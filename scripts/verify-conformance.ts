/* Hold React to the Sketch baseline's own numbers (B-7, at the tolerances of P-51 A).
 *
 * The other gates ask whether React agrees with core. This one asks whether what React
 * draws is what the boards draw, at the places Meridian ruled on:
 *
 *   values    the button's state values in every palette and mode, as React's theme sets
 *             them, and the box-shadow the browser computes for each state: 368
 *   depth     the all-palettes board read off React's pixels, L* at the top less L* at the
 *             bottom of the rim and of the pad, as each state's change from rest: 160
 *             readings, the 27 ruled as drawn (R-51 1a) included. Eight are core's own misses today
 *   pointer   a real hover and a real press end where the drawn states stand
 *   motion    the timings, the loading ring's turn, one glint across a skeleton, and both
 *             still under reduced motion: 5
 *   overlays  each of the five paints its token, and its unblurred accessible form with
 *             effects reduced: 20
 *   twin      core's bare button on the same panel, pixel against pixel. A miss that core
 *             shares is core's; a miss only here is this library's.
 *
 * The numbers are in conformance-reference.json, which build-conformance-reference.ts
 * reads from core's baseline.
 *
 *   node scripts/verify-conformance.ts                          # Storybook on 6006
 *   CONFORMANCE_PLANT=1 node scripts/verify-conformance.ts      # must catch a fault in every section
 *   CONFORMANCE_SOFTWARE=1 node scripts/verify-conformance.ts   # draw as GitHub's machines do
 *   PRISMATA_CORE_REPO=… node scripts/verify-conformance.ts --boards
 *       # also the glass and the overlays against the boards' own pixels. It exports two
 *       # documents from copies, so it needs Sketch and a checkout of core on this Mac.
 *
 * Glass is held to the closest the web comes and not to a number (c49v3): React may be no
 * further from the board than core is.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type Locator, type Page } from 'playwright';
import { coreCheckout } from './core-checkout.ts';
import { compareValue, DEPTH, MODES, PALETTES, type Mode, type Reference } from './conformance-values.ts';

const ORIGIN = process.env['STORYBOOK_ORIGIN'] ?? 'http://127.0.0.1:6006';
const PLANT = process.env['CONFORMANCE_PLANT'] === '1';
const BOARDS = process.argv.includes('--boards');
const reference = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'conformance-reference.json'), 'utf8')) as Reference;

/* Numbers read from one release say nothing about another's drawing. */
const installed = (JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../node_modules/@prismata/core/package.json'), 'utf8')) as { version: string }).version;
if (installed !== reference.core) {
  console.error(`conformance-reference.json was read from core ${reference.core}, and ${installed} is installed. Run node scripts/build-conformance-reference.ts.`);
  process.exit(1);
}

type Section = 'values' | 'depth' | 'pointer' | 'motion' | 'overlays' | 'twin' | 'boards';
const checked = {} as Record<Section, number>;
const failures: { section: Section; what: string }[] = [];
const notes: string[] = [];
/* How many readings are core's own misses. Never counted as passed. */
let cores = 0;
function check(section: Section, ok: boolean, what: string): void {
  checked[section] = (checked[section] ?? 0) + 1;
  if (!ok) failures.push({ section, what });
}

/* A fault for every section: the shadows, what a pointer does to them, the ring and the
   overlay's paint. The panel is React's; core's twin beside it is left as it is. */
const FAULT = `
  [data-conformance=panel] .pr-button { box-shadow: inset 0 9px 6px rgb(0 0 0 / 0.5) !important; }
  [data-conformance=panel] .pr-button[data-s=default]:is(:hover, :active) { box-shadow: none !important; }
  .pr-loading-ring, .pr-loading-ring::before, .pr-loading-ring::after { animation-duration: 900ms !important; }
  .pr-overlay::before { background: rgb(255 0 0) !important; }`;

const STATES = [['default', undefined], ['hover', 'convex'], ['pressed', 'dipped']] as const;
const VARIANTS = ['neutral', 'primary', 'secondary', 'quiet', 'danger'] as const;

async function open(page: Page, story: string, globals: Record<string, string>): Promise<void> {
  const set = Object.entries(globals).map(([k, v]) => `${k}:${v}`).join(';');
  await page.goto(`${ORIGIN}/iframe.html?id=materials-conformance--${story}&viewMode=story&globals=${set}`, { waitUntil: 'load', timeout: 90_000 });
  await page.waitForSelector('#storybook-root > *', { timeout: 45_000 });
  await page.waitForSelector(`[data-prismata-mode="${globals['mode']}"]`, { timeout: 45_000 });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  if (PLANT) await page.addStyleTag({ content: FAULT });
}

/* Core's own buttons, in core's markup and nothing of this library's, in the places of
   React's, on the same panel. */
async function showCore(page: Page): Promise<void> {
  await page.evaluate(() => {
    const panel = document.querySelector<HTMLElement>('[data-conformance=panel]')!;
    panel.dataset['conformance'] = 'core';
    for (const button of [...panel.querySelectorAll<HTMLElement>(':scope > button')]) {
      const { v, s } = button.dataset;
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = `pr-button${v === 'neutral' ? '' : ` ${v}`}`;
      const state = button.getAttribute('data-prismata-state');
      if (state) copy.setAttribute('data-prismata-state', state);
      copy.dataset['v'] = v;
      copy.dataset['s'] = s;
      copy.style.cssText = `position:absolute;left:${button.style.left};top:${button.style.top};width:${button.style.width};padding-inline:0`;
      const face = document.createElement('span');
      face.className = 'pr-button-face';
      face.textContent = button.textContent;
      copy.append(face);
      button.replaceWith(copy);
    }
  });
}

/* A flat ground in place of Plastic's gradients, which Chromium dithers in one of two
   ways, a level or two apart over the whole panel, from one paint to the next. Only the
   twin is compared like this: it asks about the buttons, and the ground is core's class
   on both. The two discs stay, so there is colour behind the glass. */
const flatten = (panel: Locator, flat: boolean): Promise<void> => panel.evaluate((node, on) => {
  node.classList.toggle('pr-plastic', !on);
  (node as HTMLElement).style.background = on ? 'var(--pr-canvas)' : '';
}, flat);

interface Box { x: number; y: number; w: number; h: number; v: string; s: string; bent: boolean }
const boxesOf = (panel: Locator): Promise<Box[]> => panel.evaluate((node) => {
  const p = node.getBoundingClientRect();
  return [...node.querySelectorAll<HTMLElement>(':scope > button')].map((b) => {
    const r = b.getBoundingClientRect();
    return { x: r.left - p.left, y: r.top - p.top, w: r.width, h: r.height, v: b.dataset['v']!, s: b.dataset['s']!, bent: b.hasAttribute('data-pr-bend') };
  });
});
const shoot = async (panel: Locator): Promise<string> => (await panel.screenshot({ animations: 'disabled' })).toString('base64');

/* L* at the top less L* at the bottom, on the rim's ring and on the pad, as
   baseline/tools/read-depth-palettes.mjs reads the board. */
interface Depth { v: string; s: string; ring: number; pad: number }
const readDepth = (page: Page, png: string, boxes: Box[]): Promise<Depth[]> => page.evaluate(async ([b64, list]) => {
  const img = new Image();
  img.src = `data:image/png;base64,${b64}`;
  await img.decode();
  const canvas = new OffscreenCanvas(img.width, img.height);
  const x = canvas.getContext('2d')!;
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, img.width, img.height).data;
  const lin = (v: number): number => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  const band = (x0: number, x1: number, y0: number, y1: number): number => {
    let sum = 0;
    let n = 0;
    for (let py = Math.round(y0 * 2); py < Math.round(y1 * 2); py += 1) {
      for (let px = Math.round(x0 * 2); px < Math.round(x1 * 2); px += 1) {
        const i = (py * img.width + px) * 4;
        sum += 0.2126 * lin(d[i]!) + 0.7152 * lin(d[i + 1]!) + 0.0722 * lin(d[i + 2]!);
        n += 1;
      }
    }
    const Y = sum / n;
    return Y > 216 / 24389 ? 116 * Math.cbrt(Y) - 16 : (24389 / 27) * Y;
  };
  return list.map(({ x: X, y: Y, w, h, v, s }) => {
    const r = h / 2;
    return {
      v, s,
      ring: band(X + r, X + w - r, Y + 1.5, Y + 6) - band(X + r, X + w - r, Y + h - 6, Y + h - 1.5),
      pad: band(X + r, X + w - r, Y + 9, Y + 12.5) - band(X + r, X + w - r, Y + h - 12.5, Y + h - 9),
    };
  });
}, [png, boxes] as const);

/* How far two pictures of one size are apart: the mean, and how many pixels differ by
   more than one step of 255. */
const difference = (page: Page, a: string, b: string): Promise<{ mean: number; off: number; worst: number }> => page.evaluate(async ([one, two]) => {
  const load = async (b64: string): Promise<ImageData> => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const x = new OffscreenCanvas(img.width, img.height).getContext('2d')!;
    x.drawImage(img, 0, 0);
    return x.getImageData(0, 0, img.width, img.height);
  };
  const [p, q] = [await load(one), await load(two)];
  if (p.width !== q.width || p.height !== q.height) return { mean: 255, off: p.data.length / 4, worst: 255 };
  let sum = 0;
  let off = 0;
  let worst = 0;
  for (let i = 0; i < p.data.length; i += 4) {
    const d = Math.max(...[0, 1, 2].map((k) => Math.abs(p.data[i + k]! - q.data[i + k]!)));
    sum += d;
    worst = Math.max(worst, d);
    if (d > 1) off += 1;
  }
  return { mean: sum / (p.data.length / 4), off, worst };
}, [a, b] as const);

/* Readings core itself misses, so nothing in this library can answer them. Named one by
   one, printed on every run, and allowed only while core's own button reads the same. An
   entry that no longer misses fails the run.

   Core 5.1.0 narrowed the light across a button to where Sketch draws it (Meridian,
   21 December 2026). Core 5.0.2 met all 160 readings; since then these eight hover
   readings are 0.1 to 0.2 L* past the tolerance. It is D-44 on core's list,
   proposals/open-issues.md. */
const CORES = new Set([
  'ion secondary hover ring', 'harbor primary hover ring',
  'graphite neutral hover ring', 'graphite primary hover ring', 'graphite quiet hover ring', 'graphite danger hover ring',
  'fog neutral hover ring', 'fog quiet hover ring',
]);

/* The readings were ruled from a Mac's graphics. Software drawing, which is what GitHub's
   machines have, moves some by a tenth, so there a miss is core's whenever core's own
   button in the same browser reads the same. */
const RULED_GRAPHICS = process.platform === 'darwin' && process.env['CONFORMANCE_SOFTWARE'] !== '1';

/* ---------------------------------------------------------------- the button's panel */
type Depths = Record<string, Depth>;
const depths: { react: Depths; core: Depths } = { react: {}, core: {} };

async function measureTheme(page: Page, palette: string, mode: Mode): Promise<void> {
  await open(page, 'buttons', { palette, mode });
  const where = `${palette} ${mode}`;
  const want = reference.values[palette]![mode];
  const panel = page.locator('[data-conformance=panel]');
  await page.waitForTimeout(500);
  const read = await panel.evaluate((node, names) => {
    const theme = getComputedStyle(node);
    return {
      values: Object.fromEntries(names.map((name) => [name, theme.getPropertyValue(name).trim()])),
      painted: Object.fromEntries([...node.querySelectorAll<HTMLElement>('button[data-v=neutral]')].map((b) => [b.dataset['s']!, getComputedStyle(b).boxShadow])),
    };
  }, Object.keys(want));
  for (const [name, value] of Object.entries(want)) {
    const verdict = compareValue(name, read.values[name]!, value);
    check('values', verdict.ok, `${where}: ${name}: ${verdict.why}`);
  }
  for (const [state] of STATES) {
    const verdict = compareValue('box-shadow', read.painted[state]!, `${reference.rims[palette]![mode]}, ${want[`--pr-button-${state}-glass`]}`);
    check('values', verdict.ok, `${where}: the ${state} button paints another shadow than the board: ${verdict.why}`);
  }

  const boxes = await boxesOf(panel);
  const mine = await shoot(panel);
  for (const d of await readDepth(page, mine, boxes)) depths.react[`${palette} ${d.v} ${mode} ${d.s}`] = d;
  await flatten(panel, true);
  const mineFlat = await shoot(panel);
  await flatten(panel, false);
  await showCore(page);
  await page.waitForTimeout(300);
  const twin = page.locator('[data-conformance=core]');
  for (const d of await readDepth(page, await shoot(twin), await boxesOf(twin))) depths.core[`${palette} ${d.v} ${mode} ${d.s}`] = d;
  await flatten(twin, true);
  const apart = await difference(page, mineFlat, await shoot(twin));
  check('twin', apart.off === 0, `${where}: React's buttons differ from core's in ${apart.off} pixels, by up to ${apart.worst} levels`);
}

function judgeDepth(): void {
  const read = (from: Depths, key: string, mode: Mode): number => {
    const [palette, variant, state, part] = key.split(' ') as [string, string, string, 'ring' | 'pad'];
    const of = (s: string): Depth => from[`${palette} ${variant} ${mode} ${s}`]!;
    return +(of(state)[part] - of('default')[part]).toFixed(1);
  };
  const miss = (from: Depths, key: string): string | null => {
    const ruled = reference.depth[key]!;
    const wrong: string[] = [];
    for (const mode of MODES) {
      const got = read(from, key, mode);
      /* A reading under the noise floor has no sign to agree with. */
      if (Math.abs(ruled[mode]) >= DEPTH[mode] && Math.sign(got) !== Math.sign(ruled[mode])) wrong.push(`${mode} turns the other way, ${got} against ${ruled[mode]}`);
      else if (+Math.abs(got - ruled[mode]).toFixed(1) > DEPTH[mode]) wrong.push(`${mode} ${got} against ${ruled[mode]}`);
    }
    return wrong.length ? wrong.join('; ') : null;
  };
  for (const key of Object.keys(reference.depth)) {
    const mine = miss(depths.react, key);
    const theirs = miss(depths.core, key);
    /* The two are painted apart, and software drawing moves a reading by a tenth. */
    const alike = MODES.every((mode) => Math.abs(read(depths.react, key, mode) - read(depths.core, key, mode)) < (RULED_GRAPHICS ? 0.05 : 0.15));
    if (mine && alike && (CORES.has(key) || !RULED_GRAPHICS)) {
      cores += 1;
      check('depth', true, key);
      notes.push(`core's own miss, ${key}: ${mine} L*`);
      continue;
    }
    if (!mine && CORES.has(key) && RULED_GRAPHICS) check('depth', false, `${key} is within tolerance now; take it off the list of core's misses`);
    else check('depth', !mine, `${key}: ${mine} L*${theirs ? ` (core's own button: ${theirs})` : ''}`);
  }
}

/* ------------------------------------------------------------ a real hover and press */
async function measurePointer(page: Page, mode: Mode): Promise<void> {
  await open(page, 'buttons', { palette: 'prism', mode });
  await page.waitForTimeout(400);
  const shadow = (variant: string, state: string): Promise<string> => page.locator(`[data-conformance=panel] button[data-v=${variant}][data-s=${state}]`).evaluate((node) => getComputedStyle(node).boxShadow);
  for (const variant of VARIANTS) {
    const button = page.locator(`[data-conformance=panel] button[data-v=${variant}][data-s=default]`);
    for (const [name, act] of [['hover', () => button.hover()], ['pressed', () => page.mouse.down()]] as const) {
      await act();
      const want = await shadow(variant, name);
      let verdict = compareValue('box-shadow', await shadow(variant, 'default'), want);
      /* Longer than any transition: a machine drawing without a graphics card is slow. */
      for (let i = 0; i < 80 && !verdict.ok; i += 1) {
        await page.waitForTimeout(100);
        verdict = compareValue('box-shadow', await shadow(variant, 'default'), want);
      }
      check('pointer', verdict.ok, `prism ${mode}: ${variant}, ${name} by the pointer, isn't the drawn state: ${verdict.why}`);
    }
    await page.mouse.up();
    await page.mouse.move(2, 2);
  }
}

/* --------------------------------------------------------------- the ring and the glint */
async function measureMotion(browser: Browser): Promise<void> {
  const read = async (reduced: boolean) => {
    const page = await browser.newPage({ viewport: { width: 1100, height: 700 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await open(page, 'waiting', { palette: 'prism', mode: 'light' });
    await page.waitForSelector('.pr-loading-ring');
    await page.waitForTimeout(500);
    const out = await page.evaluate((names) => {
      const theme = getComputedStyle(document.querySelector('.pr-skeleton')!);
      const moving = document.getAnimations().filter((a) => a.playState === 'running').map((a) => {
        const effect = a.effect as KeyframeEffect;
        const t = effect.getTiming();
        return { on: (effect.target as HTMLElement).className, duration: Number(t.duration), easing: t.easing, forever: t.iterations === Infinity };
      });
      return {
        timings: Object.fromEntries(names.map((n) => [n, parseFloat(theme.getPropertyValue(`--pr-${n}`))])),
        ring: moving.filter((a) => /pr-loading-ring/.test(a.on)),
        glint: moving.filter((a) => /pr-skeleton/.test(a.on)),
      };
    }, Object.keys(reference.motion));
    await page.close();
    return out;
  };
  const [full, still] = await Promise.all([read(false), read(true)]);
  check('motion', Object.entries(reference.motion).every(([k, ms]) => Math.abs(full.timings[k]! - ms) <= 0.01), `the timings are ${JSON.stringify(full.timings)} against ${JSON.stringify(reference.motion)}`);
  check('motion', full.ring.length > 0 && full.ring.every((a) => Math.abs(a.duration - reference.motion.flow) <= 0.01 && a.easing === 'linear' && a.forever), `the ring turns once every ${reference.motion.flow}ms, evenly and without end: ${JSON.stringify(full.ring)}`);
  check('motion', full.glint.length === 1, `one glint crosses the skeleton, not one a line: ${JSON.stringify(full.glint)}`);
  check('motion', still.ring.length === 0, `the ring holds still under reduced motion (R-12): ${JSON.stringify(still.ring)}`);
  check('motion', still.glint.length === 0, `no glint under reduced motion: ${JSON.stringify(still.glint)}`);
}

/* ------------------------------------------------------------------------- the overlays */
async function measureOverlays(page: Page, mode: Mode, effects: 'full' | 'opaque'): Promise<void> {
  await open(page, 'overlays', { palette: 'prism', mode, effects });
  await page.waitForTimeout(300);
  const rows = await page.evaluate((reduced) => [...document.querySelectorAll<HTMLElement>('[data-conformance]')].map((host) => {
    const name = host.dataset['conformance']!;
    const probe = document.createElement('div');
    probe.style.background = `var(--pr-overlay-${name}${reduced ? '-accessible' : ''})`;
    host.append(probe);
    const paint = (s: CSSStyleDeclaration): string => `${s.backgroundImage} | ${s.backgroundColor}`;
    const own = getComputedStyle(host.querySelector('.pr-overlay')!, '::before');
    const out = { name, paint: paint(own), token: paint(getComputedStyle(probe)), blur: own.backdropFilter };
    probe.remove();
    return out;
  }), effects === 'opaque');
  const EMPTY = 'none | rgba(0, 0, 0, 0)';
  for (const r of rows) {
    /* Sky is built from the atmosphere, so no one token holds it: it is held to painting
       something. Reverie is Frost: its token is the fill, under Frost's grain. */
    const painted = r.token === EMPTY ? r.paint !== EMPTY && !/rgb\(255, 0, 0\)/.test(r.paint) : r.paint === r.token || (r.token.startsWith('none | ') && r.paint.endsWith(r.token.slice(7)));
    const clear = effects === 'full' || !/blur/.test(r.blur);
    check('overlays', painted && clear, `${r.name} ${mode}${effects === 'opaque' ? ', effects reduced' : ''}: ${painted ? `still blurs (${r.blur})` : `paints ${r.paint.slice(0, 120)} against ${r.token.slice(0, 120)}`}`);
  }
}

/* --------------------------------------------- the boards' own pixels (this Mac only) */
interface Layer { name: string; frame: { x: number; y: number; width: number; height: number } }
interface Board extends Layer { do_objectID: string; layers: Layer[] }
/* Export some boards of one document at 2x, from a copy taken out of core's git history.
   The baseline's own files are never opened. */
function exportBoards(repo: string, file: string, wanted: RegExp): { board: Board; png: string }[] {
  const folder = mkdtempSync(join(tmpdir(), 'prismata-conformance-'));
  const copy = join(folder, 'copy.sketch');
  writeFileSync(copy, execFileSync('git', ['-C', repo, 'show', `v${reference.core}:baseline/Prismata Baseline/${file}`], { maxBuffer: 512 * 1024 * 1024 }));
  execFileSync('unzip', ['-q', '-o', copy, 'pages/*', '-d', join(folder, 'pages')]);
  const boards = readdirSync(join(folder, 'pages/pages'))
    .flatMap((name) => (JSON.parse(readFileSync(join(folder, 'pages/pages', name), 'utf8')) as { layers: Board[] }).layers)
    .filter((board) => wanted.test(board.name));
  execFileSync('/Applications/Sketch.app/Contents/MacOS/sketchtool', ['export', 'artboards', copy, `--items=${boards.map((b) => b.do_objectID).join(',')}`, '--formats=png', '--scales=2', '--use-id-for-name', `--output=${join(folder, 'png')}`], { stdio: 'ignore' });
  return boards.map((board) => ({ board, png: readFileSync(join(folder, 'png', `${board.do_objectID}@2x.png`)).toString('base64') }));
}

type Glass = { v: string; s: string; outer: number; inside: number }[];
/* Levels of 255 between a shell and the board's, over its outer 10pt and inside it. The
   label is left out: it is type and not glass. */
const readGlass = (page: Page, png: string, board: string, boxes: Box[], at: { x: number; y: number }): Promise<Glass> => page.evaluate(async ([a, b, list, origin]) => {
  const load = async (b64: string): Promise<ImageData> => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const x = new OffscreenCanvas(img.width, img.height).getContext('2d')!;
    x.drawImage(img, 0, 0);
    return x.getImageData(0, 0, img.width, img.height);
  };
  const A = await load(a);
  const B = await load(b);
  return list.map((box) => {
    const r = box.h / 2;
    const outer = [0, 0];
    const inside = [0, 0];
    for (let yy = 0; yy < box.h * 2; yy += 1) {
      for (let xx = 0; xx < box.w * 2; xx += 1) {
        const px = xx / 2;
        const py = yy / 2;
        const deep = r - Math.hypot(px - Math.min(Math.max(px, r), box.w - r), py - r);
        if (deep < 0.5 || (deep > 10 && px > 22 && px < box.w - 22 && py > 12 && py < box.h - 12)) continue;
        const i = ((Math.round(box.y * 2) + yy) * A.width + Math.round(box.x * 2) + xx) * 4;
        const j = ((Math.round((origin.y + box.y) * 2) + yy) * B.width + Math.round((origin.x + box.x) * 2) + xx) * 4;
        const into = deep <= 10 ? outer : inside;
        into[0]! += [0, 1, 2].reduce((n, k) => n + Math.abs(A.data[i + k]! - B.data[j + k]!), 0) / 3;
        into[1]! += 1;
      }
    }
    return { v: box.v, s: box.s, outer: outer[0]! / Math.max(1, outer[1]!), inside: inside[0]! / Math.max(1, inside[1]!) };
  });
}, [png, board, boxes, at] as const);

const average = (list: number[]): number => list.reduce((a, b) => a + b, 0) / list.length;
/* Two drawings of the same glass agree to well under this, which is only here so that
   rounding can't fail a build. */
const SAME = 0.05;

async function measureGlass(page: Page, repo: string): Promise<void> {
  for (const { board, png } of exportBoards(repo, '04 Actions and inputs.sketch', /^Button \/ All palettes \/ (Light|Dark)$/)) {
    const mode: Mode = board.name.endsWith('Dark') ? 'dark' : 'light';
    const mine: Glass = [];
    const theirs: Glass = [];
    let bent = 0;
    for (const palette of PALETTES) {
      const at = board.layers.find((l) => l.name.toLowerCase() === `palette / ${palette}`)!.frame;
      await open(page, 'full-glass', { palette, mode });
      await page.waitForTimeout(900);
      const panel = page.locator('[data-conformance=panel]');
      const boxes = await boxesOf(panel);
      bent += boxes.filter((b) => b.bent).length;
      mine.push(...await readGlass(page, await shoot(panel), png, boxes, at));
      await showCore(page);
      await page.waitForTimeout(900);
      const twin = page.locator('[data-conformance=core]');
      theirs.push(...await readGlass(page, await shoot(twin), png, await boxesOf(twin), at));
    }
    check('boards', bent === 120, `glass ${mode}: ${bent} of 120 shells are bent`);
    for (const part of ['outer', 'inside'] as const) {
      const [a, b] = [average(mine.map((g) => g[part])), average(theirs.map((g) => g[part]))];
      notes.push(`glass, ${mode}, ${part === 'outer' ? 'outer 10pt' : 'inside'}: React ${a.toFixed(2)} levels from the board, core ${b.toFixed(2)}`);
      check('boards', a <= b + SAME, `glass ${mode}, ${part}: React is ${a.toFixed(2)} levels from the board and core ${b.toFixed(2)}`);
    }
  }
}

async function measureOverlayBoards(page: Page, repo: string): Promise<void> {
  for (const { board, png } of exportBoards(repo, '01 Foundations.sketch', /^Overlay \/ [A-Za-z]+ \/ Prism \/ (Light|Dark)$/)) {
    const [, title, , Mode] = board.name.split(' / ') as [string, string, string, string];
    const name = title.toLowerCase();
    await open(page, 'overlays', { palette: 'prism', mode: Mode.toLowerCase() });
    /* React's page at the board's size, then core's bare overlay in its place. */
    const host = page.locator(`[data-conformance=${name}]`);
    await host.evaluate((node, size) => {
      for (const other of document.querySelectorAll<HTMLElement>('[data-conformance]')) if (other !== node) other.style.display = 'none';
      Object.assign((node as HTMLElement).style, { width: `${size.width}px`, height: `${size.height}px`, flex: 'none' });
    }, board.frame);
    await page.waitForTimeout(300);
    const mine = await shoot(host);
    await host.evaluate((node) => {
      const overlay = node.querySelector('[data-prismata-overlay]')!.getAttribute('data-prismata-overlay')!;
      node.innerHTML = '<div class="pr-overlay" style="position:absolute;inset:0"></div>';
      node.setAttribute('data-prismata-overlay', overlay);
    });
    await page.waitForTimeout(300);
    const theirs = await shoot(host);
    /* Only where the board draws nothing but the page and the overlay, 12pt clear of the rest. */
    const others = board.layers.filter((l) => l.name !== 'Plastic' && !/^Overlay \//.test(l.name))
      .map(({ frame: f }) => [f.x - 12, f.y - 12, f.x + f.width + 12, f.y + f.height + 12]);
    const from = (shot: string): Promise<number> => page.evaluate(async ([a, b, clear]) => {
      const load = async (b64: string): Promise<ImageData> => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const x = new OffscreenCanvas(img.width, img.height).getContext('2d')!;
        x.drawImage(img, 0, 0);
        return x.getImageData(0, 0, img.width, img.height);
      };
      const A = await load(a);
      const B = await load(b);
      let sum = 0;
      let n = 0;
      for (let y = 0; y < Math.min(A.height, B.height); y += 1) {
        for (let x = 0; x < Math.min(A.width, B.width); x += 1) {
          if (clear.some(([x0, y0, x1, y1]) => x / 2 >= x0! && x / 2 < x1! && y / 2 >= y0! && y / 2 < y1!)) continue;
          const i = (y * A.width + x) * 4;
          const j = (y * B.width + x) * 4;
          sum += [0, 1, 2].reduce((t, k) => t + Math.abs(A.data[i + k]! - B.data[j + k]!), 0) / 3;
          n += 1;
        }
      }
      return sum / n;
    }, [shot, png, others] as const);
    const [a, b] = [await from(mine), await from(theirs)];
    notes.push(`${name}, ${Mode.toLowerCase()}: React ${a.toFixed(2)} levels from the board, core ${b.toFixed(2)}`);
    check('boards', a <= b + SAME, `${name} ${Mode.toLowerCase()}: React is ${a.toFixed(2)} levels from the board and core ${b.toFixed(2)}`);
  }
}

/* ------------------------------------------------------------------------------ the run */
const browser = await chromium.launch({ args: [`--use-angle=${RULED_GRAPHICS ? 'metal' : 'swiftshader'}`] });
const newPage = (): Promise<Page> => browser.newPage({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: 2 });
const jobs: ((page: Page) => Promise<void>)[] = [
  ...PALETTES.flatMap((palette) => MODES.map((mode) => (page: Page) => measureTheme(page, palette, mode))),
  ...MODES.map((mode) => (page: Page) => measurePointer(page, mode)),
  ...MODES.flatMap((mode) => (['full', 'opaque'] as const).map((effects) => (page: Page) => measureOverlays(page, mode, effects))),
];
await Promise.all([0, 1, 2, 3].map(async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const page = await newPage();
    await job(page);
    await page.close();
  }
}));
await measureMotion(browser);
judgeDepth();
if (BOARDS) {
  const repo = coreCheckout();
  if (!repo) throw new Error('--boards needs a checkout of core. Set PRISMATA_CORE_REPO to its folder.');
  const page = await newPage();
  await measureGlass(page, repo);
  await measureOverlayBoards(page, repo);
} else notes.push('the boards\' own pixels were not compared; that needs --boards on a Mac with Sketch');
await browser.close();

/* What a full run counts. A scene that failed to draw would otherwise pass by checking nothing. */
const EXPECTED: Partial<Record<Section, number>> = { values: 368, depth: 160, pointer: 20, motion: 5, overlays: 20, twin: 16 };
for (const [section, n] of Object.entries(EXPECTED) as [Section, number][]) {
  if (checked[section] !== n) failures.push({ section, what: `checked ${checked[section] ?? 0} of ${n}` });
}
if (PLANT) {
  const missed = (Object.keys(EXPECTED) as Section[]).filter((section) => !failures.some((f) => f.section === section));
  console.log(missed.length ? `A planted fault went unseen in: ${missed.join(', ')}.` : `Every planted fault was caught (${failures.length} failures).`);
  process.exit(missed.length ? 1 : 0);
}
const passed = Object.fromEntries(Object.entries(checked).map(([section, n]) => [section, `${n - failures.filter((f) => f.section === section).length - (section === 'depth' ? cores : 0)} of ${n}`]));
console.log(JSON.stringify({ suite: 'conformance to the Sketch baseline', core: reference.core, passed, notes, failures: failures.map((f) => `${f.section}: ${f.what}`) }, null, 2));
if (failures.length) {
  console.error('\nReact draws something other than what the boards draw. A failure that says core misses');
  console.error('too is core\'s to answer; the rest are a rule of this library\'s.');
  process.exit(1);
}
