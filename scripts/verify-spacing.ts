/* The spacing floors, measured where they are drawn (S-13; R-41, R-46, R-50).
 *
 * Core checks the padding it publishes for each surface (`tools/check-spacing.cjs`
 * in core). A library's own stylesheets sit outside core's layers and can undo
 * that padding, so the library checks what it renders: every story, at both
 * densities, every element that wears one of core's padded surfaces, measured in
 * Chromium against the floor core's check names for that surface. A surface that
 * drops under its floor fails the build. Where core's check reads a padding, this
 * reads the drawing: how far a surface's outermost text or glyph sits from its
 * edge (S-1, S-3), a nesting surface's padding (S-6), a field's rim (R-50).
 *
 * The measures are core's (`MEASURE` in core's check). The floors and the
 * selectors come from the installed core: `floors` in `@prismata/core/flat`, and
 * each surface's selector in `@prismata/core/surface-recipes`.
 *
 *   node scripts/verify-spacing.ts                 # Storybook on 6006
 *   STORYBOOK_ORIGIN=… node scripts/verify-spacing.ts
 *   SPACING_STORIES=inputs- node scripts/verify-spacing.ts   # only stories whose id starts so
 *   SPACING_PLANT=1 node scripts/verify-spacing.ts            # must catch it: proves the gate sees a fault
 */
import { createRequire } from 'node:module';
import { chromium, type Page } from 'playwright';

const require = createRequire(import.meta.url);
const ORIGIN = process.env['STORYBOOK_ORIGIN'] ?? 'http://127.0.0.1:6006';
const ONLY = process.env['SPACING_STORIES'] ?? '';
/* SPACING_PLANT=1 squeezes every control's inline padding to 4px before measuring,
   so the gate can be seen to fail on a fault it must catch. */
const PLANT = process.env['SPACING_PLANT'] === '1';
const PAGES = 4;

type Density = 'comfortable' | 'compact';
type FloorName = 'textEdge' | 'textLine' | 'edge' | 'corner' | 'gap' | 'nest' | 'beside' | 'mark';
type FloorTable = Record<FloorName, number>;
interface Floors {
  comfortable: FloorTable & { small: FloorTable };
  compact: FloorTable & { small: FloorTable };
  smallUnder: number;
  fieldRim: Record<Density, number>;
}
interface Surface { id: string; selector?: string; padding?: string }

/* What each surface's padding must meet, as core's check measures it. */
interface Measure {
  inline?: FloorName;
  all?: FloorName;
  left?: FloorName;
  right?: FloorName;
  small?: boolean;
  rim?: boolean;
  /* A boundary of its own that the floor is measured from the outside of, as core's check has it. */
  edge?: number;
  exempt?: string;
}
const MEASURE: Record<string, Measure> = {
  control: { inline: 'textEdge' },
  compact: { inline: 'textEdge' },
  'frost-haze': { inline: 'textEdge' },
  bubble: { inline: 'textEdge' },
  'nav-item': { left: 'edge', right: 'textEdge' },
  status: { inline: 'textEdge', small: true },
  dialog: { all: 'nest' },
  dock: { all: 'nest' },
  table: { all: 'nest', edge: 1 },
  'drag-handle': { all: 'edge', small: true },
  field: { rim: true },
  bare: { exempt: 'no surface: a bare control has no coat for its text to sit on' },
};

/* Where core itself draws a surface under a floor, React keeps core's drawing
   (c8q1). That is measured, not listed: a twin wearing only core's classes is
   put beside the element, and when it has the same padding the finding is
   core's. It is counted and printed as `coreDraws`, never dropped. */

const floors = (require('@prismata/core/flat') as { floors: Floors }).floors;
const surfaces = (require('@prismata/core/surface-recipes') as { surfaces: Surface[] }).surfaces
  .filter((surface) => surface.padding && surface.selector);

const unmeasured = surfaces.filter((surface) => !MEASURE[surface.id]);
if (unmeasured.length) {
  console.error(`Core publishes a padding for ${unmeasured.map((s) => s.id).join(', ')}, which this check does not measure. Add it to MEASURE as core's check does.`);
  process.exit(1);
}

/* One element's padding as the browser draws it. A field's rim is measured from
   the shell's outer edge, its 1px boundary included. */
interface Drawn {
  coreDifference: string | null;
  /* The density in force on the element: a story can pin its own. */
  density: Density | null;
  /* A pin input past four digits, whose boxes take the compact rim once the full row does
     not fit (core's `pin-box` exception). verify-behaviour holds when they take it. */
  narrowed: boolean;
  /* A tab strip, which wears the dock's material at its own measure. */
  strip: boolean;
  /* A figure's pill, which the board draws closer than the small text floor: its words are
     this far from the edge, and no closer. */
  pill: number | null;
  selector: string; id: string; label: string; height: number;
  top: number; right: number; bottom: number; left: number; border: number; iconOnly: boolean;
  /* How far the outermost ink sits from the surface's outer edge, and whether it is
     text or a glyph: S-1 holds text to the text edge, S-3 a glyph to the edge floor. */
  inkLeft: { distance: number; glyph: boolean } | null;
  inkRight: { distance: number; glyph: boolean } | null;
}

async function measure(page: Page, checks: { id: string; selector: string }[]): Promise<Drawn[]> {
  return page.evaluate((list) => {
    const out: Drawn[] = [];
    for (const { id, selector } of list) {
      for (const element of document.querySelectorAll<HTMLElement>(selector)) {
        const box = element.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) continue;
        const style = getComputedStyle(element);
        if (style.visibility === 'hidden' || style.display === 'none') continue;
        /* Core paints a control's coat only where it is not bare, a nav item or a drag
           handle (its own `:where(:not(...))`); those carry their own measures. */
        if (id === 'control' && element.matches('.pr-bare, .pr-nav-item, .pr-drag-handle')) continue;
        const px = (value: string): number => Number.parseFloat(value) || 0;
        /* The ink: every visible text run and glyph inside, as the reader sees it. */
        const inks: { left: number; right: number; glyph: boolean }[] = [];
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (!node.textContent?.trim()) continue;
          const parent = node.parentElement;
          if (!parent || getComputedStyle(parent).visibility === 'hidden') continue;
          /* Text for assistive technology only (a visually hidden name) is not ink. */
          let invisible = false;
          for (let at: HTMLElement | null = parent; at && at !== element; at = at.parentElement) {
            const s = getComputedStyle(at);
            const r = at.getBoundingClientRect();
            if ((s.position === 'absolute' || s.position === 'fixed') && (r.width <= 1 || r.height <= 1 || s.clipPath.startsWith('inset(50%') || s.clip.startsWith('rect(0'))) { invisible = true; break; }
          }
          if (invisible) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const rect of range.getClientRects()) if (rect.width > 0) inks.push({ left: rect.left, right: rect.right, glyph: false });
        }
        for (const glyph of element.querySelectorAll<SVGElement>('svg')) {
          const rect = glyph.getBoundingClientRect();
          if (rect.width > 0 && getComputedStyle(glyph).visibility !== 'hidden') inks.push({ left: rect.left, right: rect.right, glyph: true });
        }
        const first = inks.reduce<(typeof inks)[number] | null>((a, b) => (!a || b.left < a.left ? b : a), null);
        const last = inks.reduce<(typeof inks)[number] | null>((a, b) => (!a || b.right > a.right ? b : a), null);
        const name = element.getAttribute('aria-label') ?? element.textContent?.trim().slice(0, 32) ?? '';
        const twin = element.cloneNode(true) as HTMLElement;
        for (const node of [twin, ...twin.querySelectorAll<HTMLElement>('*')]) {
          for (const name of [...node.classList]) if (/^_/.test(name)) node.classList.remove(name);
          node.removeAttribute('style');
          node.removeAttribute('id');
          node.setAttribute('data-core-twin', '');
        }
        twin.style.visibility = 'hidden';
        element.after(twin);
        const samePadding = getComputedStyle(twin).padding === style.padding;
        twin.remove();
        const pinned = element.closest('[data-prismata-density]')?.getAttribute('data-prismata-density');
        out.push({
          coreDifference: samePadding ? 'bare core has the same padding' : null,
          density: pinned === 'compact' || pinned === 'comfortable' ? pinned : null,
          narrowed: element.closest('[class*="_long_"]') !== null && parseFloat(getComputedStyle(element.parentElement!).columnGap) < 16,
          strip: element.matches('.pr-dock[role=tablist]'),
          /* build.js badgePill has 8 either side of a count, and deltaBadgeCell 12 after a change. */
          pill: element.matches('.count') ? 8 : element.matches('[class*="_delta_"]') ? 12 : null,
          selector, id, label: name || element.className.toString().slice(0, 40),
          height: box.height,
          top: px(style.paddingTop), right: px(style.paddingRight), bottom: px(style.paddingBottom), left: px(style.paddingLeft),
          border: px(style.borderTopWidth),
          /* An icon-only control centres its glyph: the text-edge floor has no text to
             hold, and its glyph's edge floor is R-67's, measured to the glyph's box. */
          iconOnly: element.matches('.icon-only, [class*="iconOnly"], [class*="icon-only"]') || (element.textContent?.trim() ?? '') === '',
          inkLeft: first ? { distance: first.left - box.left, glyph: first.glyph } : null,
          inkRight: last ? { distance: box.right - last.right, glyph: last.glyph } : null,
        });
      }
    }
    return out;
  }, checks);
}

/* S-3 and R-67: a glyph inside a control is held to its floors measured to its
   box, the drawn extent divided by icon.scale about its centre. The box a page
   gives a glyph is not always that box, so a glyph's distance is reported here
   and settled in each category's pass against the site's specimens; it does not
   fail the build yet. */
const notes: string[] = [];

function judge(drawn: Drawn, density: Density): string[] {
  const m = MEASURE[drawn.id];
  if (!m || m.exempt) return [];
  const found: string[] = [];
  const sides = { top: drawn.top, right: drawn.right, bottom: drawn.bottom, left: drawn.left };
  if (m.rim) {
    const want = floors.fieldRim[drawn.narrowed ? 'compact' : density];
    for (const [side, value] of Object.entries(sides)) {
      const rim = value + drawn.border;
      if (Math.abs(rim - want) > 0.5) found.push(`${side} rim ${rim}px, R-50 rules ${want}px`);
    }
    return found;
  }
  if (drawn.iconOnly && (m.inline || m.left || m.right)) return [];
  const small = m.small || drawn.height < floors.smallUnder;
  const table: FloorTable = small ? floors[density].small : floors[density];
  const label = small ? 'small ' : '';
  /* A surface that holds another (S-6): its padding, every side. */
  if (m.all) {
    /* The board draws a tab strip slimmer than the dock: exactly 6px around the
       tabs' faces, its rim included (05 Navigation, Tabs). */
    if (drawn.strip) {
      for (const [side, value] of Object.entries(sides)) {
        if (Math.abs(value + drawn.border - 6) > 0.5) found.push(`${side} rim ${value + drawn.border}px around a tab strip, where the board draws 6px`);
      }
      return found;
    }
    for (const [side, value] of Object.entries(sides)) {
      if (value + (m.edge ?? 0) < table[m.all] - 0.5) found.push(`${side} padding ${value}px, under the ${label}${m.all} floor ${table[m.all]}px`);
    }
    return found;
  }
  /* A surface text or a glyph sits on (S-1, S-3): where its outermost ink is. A
     side whose ink is a glyph takes the edge floor; core's nav item names the
     edge floor for its leading glyph and the text edge for its label. */
  const ink = { left: drawn.inkLeft, right: drawn.inkRight };
  for (const side of ['left', 'right'] as const) {
    const named = m[side] ?? m.inline;
    const at = ink[side];
    if (!named || !at) continue;
    const floor: FloorName = at.glyph ? 'edge' : named;
    const least = !at.glyph && drawn.pill !== null ? drawn.pill : table[floor];
    if (at.distance < least - 0.5) {
      (at.glyph ? notes : found).push(`${at.glyph ? 'glyph' : 'text'} ${Math.round(at.distance * 10) / 10}px from the ${side} edge, under the ${least === table[floor] ? `${label}${floor} floor` : 'board\'s measure'} ${least}px`);
    }
  }
  return found;
}

const index = await fetch(`${ORIGIN}/index.json`).then((response) => response.json() as Promise<{ entries: Record<string, { id: string; type: string }> }>);
const stories = Object.values(index.entries).filter((entry) => entry.type === 'story' && entry.id.startsWith(ONLY)).map((entry) => entry.id);
const checks = surfaces.map((surface) => ({ id: surface.id, selector: surface.selector! }));

const browser = await chromium.launch();
const failures: string[] = [];
const known: string[] = [];
let measured = 0;
const queue: [string, Density][] = stories.flatMap((id) => (['comfortable', 'compact'] as const).map((density): [string, Density] => [id, density]));

async function worker(): Promise<void> {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  for (let job = queue.shift(); job; job = queue.shift()) {
    const [id, density] = job;
    try {
      await page.goto(`${ORIGIN}/iframe.html?id=${id}&viewMode=story&globals=density:${density}`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#storybook-root > *', { timeout: 45_000 });
      if (PLANT) await page.addStyleTag({ content: '.pr-button:not(.icon-only, [data-core-twin]) { padding-inline: 4px !important; }' });
      const seen = new Set<string>();
      for (const drawn of await measure(page, checks)) {
        measured += 1;
        const before = notes.length;
        for (const finding of judge(drawn, drawn.density ?? density)) {
          const line = `${id} (${density}) ${drawn.selector} "${drawn.label}": ${finding}`;
          if (seen.has(line)) continue;
          seen.add(line);
          if (drawn.coreDifference) known.push(`${line} [${drawn.coreDifference}]`);
          else failures.push(line);
        }
        for (let n = before; n < notes.length; n += 1) notes[n] = `${id} (${density}) ${drawn.selector} "${drawn.label}": ${notes[n]}`;
      }
    } catch (error) {
      failures.push(`${id} (${density}): could not be measured (${(error as Error).message.split('\n')[0]})`);
    }
  }
  await page.close();
}

await Promise.all(Array.from({ length: PAGES }, () => worker()));
await browser.close();

if (PLANT) {
  const caught = failures.some((line) => line.includes('.pr-button'));
  console.log(JSON.stringify({ suite: 'spacing floors (S-13), planted fault', caught }, null, 2));
  process.exit(caught ? 0 : 1);
}
console.log(JSON.stringify({ suite: 'spacing floors (S-13)', stories: stories.length, densities: 2, measured, coreDraws: [...new Set(known.map((line) => line.replace(/^\S+ \(\w+\) /, '')))], glyphNotes: [...new Set(notes)], failures }, null, 2));
if (failures.length) process.exit(1);
