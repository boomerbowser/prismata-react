/* S-14: a part that floats over the page keeps its floor from the window's edge, 16 at
 * comfortable density and 8 at compact; a sheet keeps it from the edges it is not attached to
 * (Meridian, 27 December 2026; core 5.14.0).
 *
 * Core's stylesheet places nothing, so nothing in core can check this. jsdom has no layout, so
 * no unit test can. Every part React Aria places is opened here with its trigger pushed 4px
 * from two opposite corners of a small window, which between them are all four edges, and its
 * box is measured. Dialogs, sheets and the tour are opened where their stories put them.
 *
 *   node scripts/verify-window-edge.ts                 # Storybook on 6006
 *   STORYBOOK_ORIGIN=… node scripts/verify-window-edge.ts
 *   WINDOW_EDGE_PLANT=1 node scripts/verify-window-edge.ts   # raises core's floor to 40: every kind must be caught
 */
import { createRequire } from 'node:module';
import { chromium, type Page } from 'playwright';

const { floors } = createRequire(import.meta.url)('@prismata/core/flat') as { floors: Record<Density, { window: number }> };
const ORIGIN = process.env['STORYBOOK_ORIGIN'] ?? 'http://127.0.0.1:6006';
const PLANT = process.env['WINDOW_EDGE_PLANT'] === '1';
const PAGES = 4;

type Density = 'comfortable' | 'compact';
type Edge = 'top' | 'right' | 'bottom' | 'left';
type Corner = 'top left' | 'bottom right';
const CORNERS: Corner[] = ['top left', 'bottom right'];
const WINDOWS = [{ width: 320, height: 568 }, { width: 1024, height: 480 }];

/* What React Aria places. Every trigger in the story is tried. */
const ANCHORED = [
  'overlays-anchored-surfaces--',
  'overlays-overlayarrow--on-a-popover',
  'inputs-every-state-as-the-board--select-open',
  'inputs-every-state-as-the-board--date-time-picker-open',
  'inputs-every-state-as-the-board--cascader-open',
  'inputs-every-state-as-the-board--multi-select-open',
  'inputs-every-state-as-the-board--combobox-open',
  'navigation-menu-bars--bar',
  'commerce-sort-select--default',
];
/* What stands in the window by itself, and the edges it is attached to. */
const STANDING: { id: string; part: string; attached?: Edge[] }[] = [
  { id: 'overlays-dialog--default', part: '.pr-dialog' },
  { id: 'overlays-command-palette--palette', part: '.pr-dialog' },
  { id: 'feedback-tour--a-guided-sequence', part: '[role=dialog]' },
  { id: 'overlays-drawer--modal', part: '.sheet', attached: ['top', 'bottom', 'right'] },
];

const index = await fetch(`${ORIGIN}/index.json`).then((response) => response.json() as Promise<{ entries: Record<string, { id: string; type: string }> }>);
const ids = Object.values(index.entries).filter((entry) => entry.type === 'story').map((entry) => entry.id);
const failures: string[] = [];
const kinds = new Map<string, number>();
const caught = new Set<string>();

interface Box { top: number; right: number; bottom: number; left: number; kind: string; spill: number }

/** Distances from each edge of the window, once the part has stopped moving. */
async function boxes(page: Page, selector: string): Promise<Box[]> {
  return page.evaluate(async (query) => {
    const read = () => [...document.querySelectorAll<HTMLElement>(query)]
      .filter((node) => node.checkVisibility() && node.getBoundingClientRect().width > 1)
      .map((node) => {
        const box = node.getBoundingClientRect();
        const { clientWidth, clientHeight } = document.documentElement;
        /* A popover holding a menu is itself a dialog, so what it holds names it. */
        const role = node.querySelector('[role=menu], [role=listbox], [role=grid]')?.getAttribute('role') ?? node.getAttribute('role') ?? 'popover';
        return { top: box.top, right: clientWidth - box.right, bottom: clientHeight - box.bottom, left: box.left, kind: role,
          /* What it holds past its own bottom edge, when it is at its cap and does not
             scroll. Below its cap, what stands outside it is an arrow. */
          spill: getComputedStyle(node).overflowY === 'visible' && box.height >= Number.parseFloat(getComputedStyle(node).maxHeight) - 1
            ? node.scrollHeight - node.clientHeight : 0 };
      });
    let last = '';
    for (let n = 0, same = 0; n < 45 && same < 4; n += 1) {
      await new Promise(requestAnimationFrame);
      const now = JSON.stringify(read());
      same = now === last && now !== '[]' ? same + 1 : 0;
      last = now;
    }
    return read();
  }, selector);
}

function judge(where: string, density: Density, found: Box[], attached: Edge[] = [], as?: string): void {
  const floor = PLANT ? 40 : floors[density].window;
  for (const box of found) {
    const kind = as ?? box.kind;
    kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
    if (box.spill > 1) failures.push(`${where}: ${kind} holds ${box.spill}px more than it has room for, and does not scroll`);
    for (const edge of ['top', 'right', 'bottom', 'left'] as const) {
      if (attached.includes(edge)) {
        if (Math.abs(box[edge]) > 0.5) failures.push(`${where}: ${kind} is ${box[edge].toFixed(1)}px from the ${edge} edge it is attached to`);
      } else if (box[edge] < floor - 0.5) {
        failures.push(`${where}: ${kind} is ${box[edge].toFixed(1)}px from the window's ${edge} edge, under ${floor}`);
        caught.add(kind);
      }
    }
  }
}

const TRIGGERS = '#storybook-root :is([aria-haspopup], [role=combobox], [data-window-edge]):not(:disabled)';

/** Moves the whole story so one trigger sits 4px from a corner of the window. */
async function push(page: Page, n: number, corner: Corner): Promise<void> {
  await page.evaluate(({ query, at, to }) => {
    const root = document.querySelector<HTMLElement>('#storybook-root')!;
    document.documentElement.style.overflow = 'hidden';
    root.style.cssText += ';position:relative;left:0;top:0';
    window.scrollTo(0, 0);
    const node = document.querySelectorAll<HTMLElement>(query)[at]!;
    const box = (node.closest('.pr-field-shell') ?? node).getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    root.style.left = `${to.includes('left') ? 4 - box.left : clientWidth - 4 - box.right}px`;
    root.style.top = `${to.includes('top') ? 4 - box.top : clientHeight - 4 - box.bottom}px`;
  }, { query: TRIGGERS, at: n, to: corner });
}

type Job = (page: Page) => Promise<void>;
const jobs: Job[] = [];
const url = (id: string, density: Density): string => `${ORIGIN}/iframe.html?id=${id}&viewMode=story&globals=density:${density}`;

for (const id of ids.filter((one) => ANCHORED.some((start) => one.startsWith(start)))) {
  for (const density of ['comfortable', 'compact'] as const) for (const size of WINDOWS) jobs.push(async (page) => {
    await page.setViewportSize(size);
    await page.goto(url(id, density), { waitUntil: 'networkidle' });
    await page.waitForSelector('#storybook-root > *');
    /* A tooltip's or a hover card's trigger says nothing about itself, so in the overlays'
       own stories any other button is tried. */
    const count = await page.evaluate(({ query, any }) => {
      if (any) for (const node of document.querySelectorAll('#storybook-root button:not([aria-haspopup])')) node.setAttribute('data-window-edge', '');
      return document.querySelectorAll(query).length;
    }, { query: TRIGGERS, any: id.startsWith('overlays-') });
    for (let n = 0; n < count; n += 1) for (const corner of CORNERS) {
      /* Whatever the last one opened is gone before the story moves. */
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('[data-placement]'));
      await push(page, n, corner);
      const trigger = page.locator(TRIGGERS).nth(n);
      const what = await trigger.evaluate((node) => ({ box: node.getAttribute('role') === 'combobox' && node.tagName === 'INPUT', says: node.hasAttribute('data-window-edge') }));
      if (what.says) {
        /* From the keyboard, which is how a tooltip opens at once. */
        await page.keyboard.press('Shift');
        await trigger.focus();
        await page.waitForTimeout(80);
        if (!await page.locator('[data-placement]').count()) await trigger.click({ force: true });
      } else if (what.box) { await trigger.focus(); await page.keyboard.press('ArrowDown'); }
      else await trigger.click({ force: true });
      const found = await boxes(page, '[data-placement]');
      judge(`${id} (${density}, ${size.width}×${size.height}, trigger ${n + 1} at the ${corner})`, density, found);
    }
  });
}
for (const one of STANDING) for (const density of ['comfortable', 'compact'] as const) for (const size of WINDOWS) jobs.push(async (page) => {
  const where = `${one.id} (${density}, ${size.width}×${size.height})`;
  await page.setViewportSize(size);
  await page.goto(url(one.id, density), { waitUntil: 'networkidle' });
  if (!await page.locator(one.part).first().isVisible()) await page.locator('#storybook-root button').filter({ hasText: /open|start/i }).first().click();
  await page.waitForSelector(one.part);
  const found = await boxes(page, one.part);
  if (!found.length) failures.push(`${where}: nothing opened`);
  judge(where, density, found, one.attached, one.attached ? 'sheet' : one.id.includes('tour') ? 'tour' : one.id.includes('palette') ? 'palette' : 'dialog');
});

/* The editor's "/" menu places itself, at the caret: the text is pushed to each corner. */
for (const density of ['comfortable', 'compact'] as const) for (const size of WINDOWS) for (const corner of CORNERS) jobs.push(async (page) => {
  await page.setViewportSize(size);
  await page.goto(url('inputs-richtexteditor--document', density), { waitUntil: 'networkidle' });
  const field = page.locator('#storybook-root [contenteditable=true]').first();
  await field.click();
  await page.keyboard.press('ControlOrMeta+End');
  await page.keyboard.press('Enter');
  await page.evaluate((to) => {
    const root = document.querySelector<HTMLElement>('#storybook-root')!;
    document.documentElement.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    /* The line the caret is on, which the Enter above left empty. */
    const at = getSelection()!.anchorNode!;
    const line = (at instanceof Element ? at : at.parentElement!).getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    root.style.cssText += `;position:relative;left:${to.includes('left') ? 4 - line.left : clientWidth - 30 - line.left}px;top:${to.includes('top') ? 4 - line.top : clientHeight - 4 - line.bottom}px`;
  }, corner);
  await page.keyboard.type('/');
  await page.waitForSelector('[class*="_slash_"]');
  judge(`the editor's "/" menu (${density}, ${size.width}×${size.height}, at the ${corner})`, density, await boxes(page, '[class*="_slash_"]'), [], 'slash menu');
});

const browser = await chromium.launch();
await Promise.all(Array.from({ length: PAGES }, async () => {
  /* Without movement: where a part comes to rest is the same, and it is there at once. */
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(20_000);
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    await job(page).catch((error: unknown) => { failures.push(`${page.url()}: could not be measured (${(error as Error).message.split('\n')[0]})`); });
  }
}));
await browser.close();

/* A kind that never opened was never checked. */
const NEEDED = ['menu', 'listbox', 'grid', 'tooltip', 'dialog', 'sheet', 'tour', 'palette', 'slash menu'];
for (const kind of NEEDED) if (!kinds.has(kind)) failures.push(`no ${kind} was opened, so none was measured`);

if (PLANT) {
  const missed = NEEDED.filter((kind) => !caught.has(kind));
  console.log(JSON.stringify({ suite: 'window edge (S-14), planted fault', missed }, null, 2));
  process.exit(missed.length ? 1 : 0);
}
console.log(JSON.stringify({ suite: 'window edge (S-14)', measured: Object.fromEntries(kinds), failures: failures.length }, null, 2));
for (const line of failures) console.log(`  ${line}`);
if (failures.length) process.exit(1);
