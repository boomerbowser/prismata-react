/* Hold the WebGL 2 layer to what it costs the reader.
 *
 * The layer used to make a context for every press, and compile, link and ask
 * for the link status inside the press's own handler. Asking makes the page
 * wait for the GPU process: the first press froze the page for a third of a
 * second on an M2 Pro (30 November 2026). These checks are about where the work
 * happens rather than how long it takes, so they hold on any runner:
 *
 *   - a page with no shader surface never makes a WebGL context;
 *   - a page with one makes exactly one, however often it is pressed;
 *   - no context is made, and nothing is compiled, linked or asked about,
 *     while a press is being handled;
 *   - the first press after the page has settled does paint;
 *   - two surfaces pressed together both paint, from the one context;
 *   - all of it holds in a browser without KHR_parallel_shader_compile, where
 *     a program's completion cannot be polled.
 *
 *   node scripts/check-shaders.ts   (after next build) */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type Page } from 'playwright';

/* What the probe records in the page. */
interface ShaderLog { contexts: number; linked: number; inPress: string[]; pressing: boolean }
declare global {
  interface Window { __shaders: ShaderLog }
}

const HERE = dirname(fileURLToPath(import.meta.url));
const PORT = 4417;
const ORIGIN = `http://localhost:${PORT}`;
const server = spawn(process.execPath, [join(HERE, '../../../scripts/serve-static.ts'), join(HERE, '../out'), String(PORT)], { stdio: 'ignore' });

/* Runs in the page before any of its scripts. */
const probe = (withoutParallel: boolean): void => {
  const log: ShaderLog = (window.__shaders = { contexts: 0, linked: 0, inPress: [], pressing: false });
  if (withoutParallel) {
    const getExtension = WebGL2RenderingContext.prototype.getExtension as (this: WebGL2RenderingContext, name: string) => unknown;
    (WebGL2RenderingContext.prototype as unknown as { getExtension: (name: string) => unknown }).getExtension = function (this: WebGL2RenderingContext, name: string) {
      return name === 'KHR_parallel_shader_compile' ? null : getExtension.call(this, name);
    };
  }
  const getContext = HTMLCanvasElement.prototype.getContext as (this: HTMLCanvasElement, type: string, ...rest: unknown[]) => RenderingContext | null;
  (HTMLCanvasElement.prototype as unknown as { getContext: (type: string, ...rest: unknown[]) => RenderingContext | null }).getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
    if (String(type).startsWith('webgl')) {
      log.contexts += 1;
      if (log.pressing) log.inPress.push('getContext');
    }
    return getContext.call(this, type, ...rest);
  };
  for (const name of ['compileShader', 'linkProgram', 'getShaderParameter', 'getProgramParameter']) {
    const methods = WebGL2RenderingContext.prototype as unknown as Record<string, (this: WebGL2RenderingContext, ...args: unknown[]) => unknown>;
    const original = methods[name]!;
    methods[name] = function (this: WebGL2RenderingContext, ...args: unknown[]) {
      if (log.pressing) log.inPress.push(name);
      const result = original.apply(this, args);
      if (name === 'getProgramParameter' && args[1] === this.LINK_STATUS && result) log.linked += 1;
      return result;
    };
  }
  /* From the first listener a press reaches to the end of its task. */
  for (const type of ['pointerdown', 'keydown', 'click']) {
    addEventListener(type, () => { log.pressing = true; setTimeout(() => { log.pressing = false; }, 0); }, true);
  }
};

const failures: string[] = [];
const expect = (ok: boolean, message: string): void => { if (!ok) failures.push(message); };
/* Presses the controls together and returns the surfaces that never painted. A
   surface is its own control unless `painted` names another.

   The page's clock is stopped for the press and then moved on a step at a time.
   An effect lasts 1.6 s of the page's time, and SwiftShader can spend longer
   than that on its first draw when a runner is busy: on a running clock the
   effect is over before its second frame, and the first is clear by design. On
   a stopped one it gets the same frames on any machine. */
const STEP = 50;
const LONGEST = 5000; /* no effect plays for longer (`play`) */
const pressTogether = async (page: Page, selectors: string[], painted = selectors): Promise<string[]> => {
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  for (const selector of selectors) await page.locator(selector).first().click();
  let waiting = painted;
  for (let played = 0; waiting.length && played < LONGEST; played += STEP) {
    await page.clock.runFor(STEP);
    waiting = await page.evaluate((list) => list.filter((selector) => {
      const canvas = document.querySelector(selector)?.querySelector<HTMLCanvasElement>(':scope > canvas');
      const data = canvas?.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data;
      return !data?.some((value, i) => i % 4 === 3 && value > 0);
    }), waiting);
  }
  await page.clock.resume();
  return waiting;
};

let browser: Browser | undefined;
try {
  for (let i = 0; i < 50; i += 1) {
    try { if ((await fetch(ORIGIN)).ok) break; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async (path: string, withoutParallel = false): Promise<Page> => {
    const page = await (await browser!.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
    await page.clock.install();
    await page.addInitScript(probe, withoutParallel);
    await page.goto(ORIGIN + path, { waitUntil: 'load' });
    return page;
  };

  for (const path of ['/components/button/', '/blocks/', '/surfaces/']) {
    const page = await open(path);
    /* Longer than the idle build of a page that has shaders takes to start. */
    await page.waitForTimeout(3000);
    expect(await page.evaluate(() => window.__shaders.contexts) === 0, `${path}: made a WebGL context, and has no shader surface`);
    await page.context().close();
  }

  /* [page, what to press together, how many programs the page builds, its name, and what paints where that is not what was pressed] */
  const surfaces: [string, string[], number, string, string[]?][] = [
    ['/', ['.launch-theme [role=radio]:nth-of-type(2)'], 1, 'the home page’s palettes', ['.launch-screen .pr-frost']],
    ['/guides/motion/', ['.shader-surface.pr-frost', '.shader-surface.pr-haze'], 4, 'the motion guide’s Frost and Mirage tiles'],
  ];
  for (const withoutParallel of [false, true]) {
    for (const [path, selectors, programs, name, painted] of surfaces) {
      const where = `${path}${withoutParallel ? ' (no KHR_parallel_shader_compile)' : ''}`;
      const page = await open(path, withoutParallel);
      if (!(await page.evaluate(() => 'WebGL2RenderingContext' in window && !!document.createElement('canvas').getContext('webgl2')))) {
        console.warn(`${where}: this browser has no WebGL 2, so nothing was pressed`);
        await page.context().close();
        continue;
      }
      /* The probe above counted the context that question made. */
      await page.evaluate(() => { window.__shaders.contexts = 0; });
      const built = await page.waitForFunction((n) => window.__shaders.linked >= n, programs, { timeout: 20000 }).then(() => true, () => false);
      expect(built, `${where}: the page did not build its ${programs} shader programs within 20 s of loading`);
      expect(await page.evaluate(() => window.__shaders.contexts) === 1, `${where}: building the shaders made ${await page.evaluate(() => window.__shaders.contexts)} WebGL contexts; the page shares one`);
      await page.locator(selectors[0] ?? '').first().scrollIntoViewIfNeeded();
      for (const selector of await pressTogether(page, selectors, painted)) expect(false, `${where}: the first press of ${selector} painted nothing`);
      for (let press = 0; press < 2; press += 1) {
        for (const selector of selectors) await page.locator(selector).first().click();
        await page.waitForTimeout(400);
      }
      const log = await page.evaluate(() => window.__shaders);
      expect(log.contexts === 1, `${where}: pressing ${name} left the page with ${log.contexts} WebGL contexts; it shares one, made before the press`);
      expect(log.inPress.length === 0, `${where}: while a press of ${name} was handled, the page called ${[...new Set(log.inPress)].join(', ')}`);
      await page.context().close();
    }
  }
} finally {
  await browser?.close();
  server.kill();
}

if (failures.length) {
  for (const failure of failures) console.error(failure);
  process.exit(1);
}
console.log(JSON.stringify({ suite: 'the WebGL 2 layer costs a press nothing', failures: [] }, null, 2));
