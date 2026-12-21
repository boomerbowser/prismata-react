// @ts-nocheck Strict types pending: see docs/2026-12-21-react-4-plan.md, "Scripts in TypeScript".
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
import { chromium } from 'playwright';

const HERE = dirname(fileURLToPath(import.meta.url));
const PORT = 4417;
const ORIGIN = `http://localhost:${PORT}`;
const server = spawn(process.execPath, [join(HERE, '../../../scripts/serve-static.ts'), join(HERE, '../out'), String(PORT)], { stdio: 'ignore' });

/* Runs in the page before any of its scripts. */
const probe = (withoutParallel) => {
  const log = (window.__shaders = { contexts: 0, linked: 0, inPress: [], pressing: false });
  if (withoutParallel) {
    const getExtension = WebGL2RenderingContext.prototype.getExtension;
    WebGL2RenderingContext.prototype.getExtension = function (name) {
      return name === 'KHR_parallel_shader_compile' ? null : getExtension.call(this, name);
    };
  }
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    if (String(type).startsWith('webgl')) {
      log.contexts += 1;
      if (log.pressing) log.inPress.push('getContext');
    }
    return getContext.call(this, type, ...rest);
  };
  for (const name of ['compileShader', 'linkProgram', 'getShaderParameter', 'getProgramParameter']) {
    const original = WebGL2RenderingContext.prototype[name];
    WebGL2RenderingContext.prototype[name] = function (...args) {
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

const failures = [];
const expect = (ok, message) => { if (!ok) failures.push(message); };
/* Watches the surfaces from before the press until each has shown a painted
   frame. A shader's first frames can be clear, and a slow runner draws few of
   them, so one look at one instant says nothing. Resolves to the surfaces
   that never painted. */
const watch = (page, selectors) => page.evaluate((list) => {
  window.__unpainted = new Promise((resolve) => {
    const waiting = new Set(list);
    const began = performance.now();
    const look = () => {
      for (const selector of [...waiting]) {
        const canvas = document.querySelector(selector)?.querySelector<HTMLElement>(':scope > canvas');
        const data = canvas?.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data;
        if (!data) continue;
        for (let i = 3; i < data.length; i += 4) if (data[i]) { waiting.delete(selector); break; }
      }
      if (!waiting.size || performance.now() - began > 6000) resolve([...waiting]);
      else requestAnimationFrame(look);
    };
    look();
  });
}, selectors);

let browser;
try {
  for (let i = 0; i < 50; i += 1) {
    try { if ((await fetch(ORIGIN)).ok) break; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async (path, withoutParallel = false) => {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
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

  /* [page, the surfaces to press together, how many programs the page builds] */
  const surfaces = [
    ['/', ['.stack-resin'], 2, 'the home page’s Resin control'],
    ['/guides/motion/', ['.shader-surface.pr-frost', '.shader-surface.pr-haze'], 4, 'the motion guide’s Frost and Mirage tiles'],
  ];
  for (const withoutParallel of [false, true]) {
    for (const [path, selectors, programs, name] of surfaces) {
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
      await page.locator(selectors[0]).first().scrollIntoViewIfNeeded();
      await watch(page, selectors);
      for (const selector of selectors) await page.locator(selector).first().click();
      for (const selector of await page.evaluate(() => window.__unpainted)) expect(false, `${where}: the first press of ${selector} painted nothing`);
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
