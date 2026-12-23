/* Render each material in Prismata React and beside it in bare core, and compare.
 *
 * This is the aesthetic drift check. Token values are covered by `lint:tokens`
 * and the round-trip gate; this checks that the values reach a pixel, which a
 * correct token does not guarantee.
 *
 * The reference is core itself. For every specimen in the parity story, and for
 * the components listed in WORN, a twin is made on the same page: the same
 * element and attributes, wearing only core's classes (every hashed CSS-module
 * class removed, inline style dropped). Core paints the twin; this library paints
 * the specimen. Any difference in diffusion, shadow, fill or edge is a rule of
 * this library's that overrides core's, because the library's modules sit outside
 * core's layers and win. Neither side is written down here, so when core changes,
 * the expectation changes with it.
 *
 * Until core 4.0 the reference was the design-system site's playground page,
 * which the site's redesign retired.
 *
 *   node scripts/verify-materials.ts                 # Storybook on 6006
 *   STORYBOOK_ORIGIN=… node scripts/verify-materials.ts
 *   VERIFY_PLANT_RED=1 node scripts/verify-materials.ts   # must catch it: every specimen painted red
 */
import { createRequire } from 'node:module';
import { chromium, type Page } from 'playwright';

const STORYBOOK = process.env['STORYBOOK_ORIGIN'] ?? 'http://127.0.0.1:6006';
const PLANT = process.env['VERIFY_PLANT_RED'] === '1';

/* Every palette, light and dark: a rule of this library's can agree with core in
   Prism light and part from it in dark, where core paints each material anew. */
const flat = createRequire(import.meta.url)('@prismata/core/flat') as { palettes: Record<string, unknown> };
const THEMES = Object.keys(flat.palettes).flatMap((palette) => ['light', 'dark'].map((mode) => ({ palette, mode })));

/* Everything else is core's default, so a reviewer's toolbar cannot turn a
   measurement into a failure. */
const STORY = 'materials-parity--every-material';

/* What is compared on the element: the material. */
const MATERIAL = ['backdrop-filter', 'box-shadow', 'background-color', 'border-top-color', 'border-top-width'];
/* What is compared on a paint layer. `content` first: a pseudo-element with no
   content does not exist, yet every other property on it computes to something
   plausible. The inset is read as four longhands. */
const LAYER = ['content', 'background-color', 'filter', 'top', 'right', 'bottom', 'left'];

/* One comparison: a specimen in this library, optionally one of its layers. */
interface Pair { material: string; react: string; layer?: '::before' | '::after' }

const PAIRS: Pair[] = [
  { material: 'resin', react: '[data-material="resin"]' },
  { material: 'frost', react: '[data-material="frost"]' },
  { material: 'haze', react: '[data-material="haze"]' },
  /* The neutral control's reading pad is its ::before. */
  { material: 'resin-control', react: '[data-material="resin-control"] button' },
  { material: 'resin-control ::before', react: '[data-material="resin-control"] button', layer: '::before' },
];
/* The material variants (R-28): each on the element, and where its material is
   a paint layer, on that layer too. */
const VARIANTS: [string, ('::before' | '::after')?][] = [
  ['haze-inset', '::before'], ['haze-flush', '::before'], ['haze-flat'], ['haze-flat-sunken'], ['haze-raised', '::before'],
  ['frost-pane'], ['frost-flat'], ['frost-docked'], ['frost-sheet'], ['frost-reading', '::after'],
  ['resin-flat'], ['resin-divider'], ['choice'], ['choice-outline'], ['choice-radio'], ['field-block'],
];
for (const [name, layer] of VARIANTS) {
  PAIRS.push({ material: name, react: `[data-material="${name}"]` });
  if (layer) PAIRS.push({ material: `${name} ${layer}`, react: `[data-material="${name}"]`, layer });
}

/* Components that wear a core surface rather than a parity specimen, each in its
   own story. A component that wears the class and then overrides part of it
   shows up here as drift. */
const WORN: { story: string; pairs: Pair[] }[] = [
  { story: 'inputs-richtextsurface--with-mentions', pairs: [{ material: 'mentions suggestions (frost)', react: '#storybook-root .pr-frost' }] },
];

/* Differences that are known, explained and somebody's decision. Named, never
   pattern-matched, and printed on every run. Empty. */
const KNOWN = new Map<string, string>([]);

type Reading = { react: Record<string, string>; core: Record<string, string> } | null;

async function compare(page: Page, story: string, pairs: Pair[], theme: { palette: string; mode: string }): Promise<Record<string, Reading>> {
  await page.goto(`${STORYBOOK}/iframe.html?id=${story}&viewMode=story&globals=palette:${theme.palette};mode:${theme.mode}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#storybook-root > *', { timeout: 45_000 });
  await page.waitForSelector(`[data-prismata-palette="${theme.palette}"][data-prismata-mode="${theme.mode}"]`, { timeout: 45_000 });
  await page.waitForTimeout(600);
  if (PLANT) await page.addStyleTag({ content: '[data-material], #storybook-root .pr-frost { background-color: rgb(255, 0, 0) !important; }' });
  return page.evaluate(({ list, material, layerProps }) => {
    const out: Record<string, Reading> = {};
    const twins = new Map<Element, HTMLElement>();
    /* The twin: the same element and attributes, wearing only core's classes. */
    const twinOf = (element: HTMLElement): HTMLElement => {
      const found = twins.get(element);
      if (found) return found;
      const twin = element.cloneNode(true) as HTMLElement;
      for (const node of [twin, ...twin.querySelectorAll<HTMLElement>('*')]) {
        for (const name of [...node.classList]) if (/^_/.test(name)) node.classList.remove(name);
        node.removeAttribute('style');
        node.removeAttribute('data-material');
        node.removeAttribute('id');
      }
      const box = element.getBoundingClientRect();
      twin.style.cssText = `position:absolute;left:-9999px;top:0;width:${box.width}px;height:${box.height}px`;
      element.parentElement!.append(twin);
      twins.set(element, twin);
      return twin;
    };
    const read = (node: Element, layer: string | undefined, props: string[]): Record<string, string> => {
      const style = getComputedStyle(node, layer ?? null);
      return Object.fromEntries(props.map((p) => [p, style.getPropertyValue(p)]));
    };
    for (const pair of list) {
      const element = document.querySelector<HTMLElement>(pair.react);
      if (!element) { out[pair.material] = null; continue; }
      const props = pair.layer ? layerProps : material;
      out[pair.material] = { react: read(element, pair.layer, props), core: read(twinOf(element), pair.layer, props) };
    }
    for (const twin of twins.values()) twin.remove();
    return out;
  }, { list: pairs, material: MATERIAL, layerProps: LAYER });
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const failures: string[] = [];
const allowed: string[] = [];
let compared = 0;
for (const theme of PLANT ? THEMES.slice(0, 1) : THEMES) {
  const readings: Record<string, Reading> = { ...(await compare(page, STORY, PAIRS, theme)) };
  for (const worn of WORN) Object.assign(readings, await compare(page, worn.story, worn.pairs, theme));
  const where = `${theme.palette} ${theme.mode}`;
  for (const [material, reading] of Object.entries(readings)) {
    if (!reading) { failures.push(`${where}: ${material}: no specimen renders it`); continue; }
    for (const [property, mine] of Object.entries(reading.react)) {
      compared += 1;
      const core = reading.core[property];
      if (mine === core) continue;
      const key = `${material}.${property}`;
      const detail = `${where}: ${key} differs from core\n      core:  ${core}\n      React: ${mine}`;
      const known = KNOWN.get(key);
      if (known) allowed.push(`${detail}\n      known: ${known}`);
      else failures.push(detail);
    }
  }
}
await browser.close();

if (PLANT) {
  const caught = failures.some((line) => line.includes('background-color'));
  console.log(JSON.stringify({ suite: 'material parity with core, planted fault', caught }, null, 2));
  process.exit(caught ? 0 : 1);
}

console.log(JSON.stringify({ suite: 'material parity with core', themes: THEMES.length, comparisons: compared, allowed, failures }, null, 2));
if (failures.length) {
  console.error('\nA material renders differently here than core renders it: one of this library\'s');
  console.error('rules overrides core\'s. Core follows the Sketch baseline, so the difference is a defect');
  console.error('here until it is shown to be one in core.');
  process.exit(1);
}
