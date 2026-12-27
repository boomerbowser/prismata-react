/* Look at the built site, in a browser, for what its design rules out.
 *
 *   - No page is wider than its window, at five widths from 320 up.
 *   - Haze and Stone never sit straight on Plastic: they take a Frost or Resin
 *     frame (Meridian, c9ob). The old site did this in about twenty places.
 *   - No text of the site's own is closer than 8px to its surface's edge.
 *   - The site's own text can be read in all eight palettes, light and dark.
 *   - A page loads without an error or a missing file, and has one main heading.
 *
 * Every page is opened for all but the palettes, which take one page of each
 * kind. What stands inside an example is the library's, and its own gates
 * measure it; its materials are looked at here too, because an example's ground
 * is the site's.
 *
 *   node scripts/check-site.ts               (after next build)
 *   CHECK_SITE=/guides node scripts/check-site.ts      only addresses that start so
 *   CHECK_SITE_PLANT=1 node scripts/check-site.ts      must catch four faults */
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Page } from 'playwright';
import { HIDE_TEXT, contrasts } from '../../../scripts/readable.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '../out');
const PORT = 4418;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const ONLY = process.env['CHECK_SITE'] ?? '/';
const PLANT = process.env['CHECK_SITE_PLANT'] === '1';
const WIDTHS = [320, 390, 768, 1024, 1440];
const ROOM = 8;
/* Links and status words the baseline draws in its own inks (verify-contrast.ts). */
const BASELINE_FLOOR = 3.35;
const WORKERS = 6;

const PALETTES = Object.keys((createRequire(import.meta.url)('@prismata/core/flat') as { palettes: Record<string, unknown> }).palettes);
/* One of each kind of page. */
const KINDS = PLANT ? ['/platforms/'] : [
  '/', '/getting-started/', '/platforms/', '/components/', '/components/actions/', '/components/button/',
  '/blocks/', '/blocks/auth-block/', '/surfaces/', '/surfaces/haze/', '/guides/theming/', '/guides/materials/', '/guides/forms/', '/guides/motion/',
].filter((path) => path.startsWith(ONLY));

/* The preview frames are parts of other pages. */
const pages = PLANT ? ['/platforms/'] : readdirSync(OUT, { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('index.html') && !f.startsWith('frame/') && !f.startsWith('_') && !f.startsWith('404'))
  .map((f) => `/${f.slice(0, -'index.html'.length)}`).filter((path) => path.startsWith(ONLY)).sort();
if (!pages.length) { console.error('No pages to check: run next build first.'); process.exit(1); }

const failures: string[] = [];

/* What is wrong with where things sit, in the page as it stands. */
const look = (page: Page, room: number): Promise<{ wide: number; onPlastic: string[]; tight: string[] }> => page.evaluate((ROOM) => {
  const name = (el: Element): string => `${el.className.toString().replace(/_\w+_\w+_\d+/g, '').trim().slice(0, 50)} "${(el.textContent ?? '').trim().slice(0, 24)}"`;
  const MATERIAL = ['pr-plastic', 'pr-frost', 'pr-resin', 'pr-haze', 'pr-stone', 'pr-frost-haze', 'pr-resin-haze', 'pr-dialog', 'pr-button', 'pr-table-scroll', 'pr-field-shell', 'pr-dock', 'pr-group'];
  /* A page's tabs wear Frost and paint none (`.bare-tabs`), so what counts is paint. */
  const seen = new Map<Element, boolean>();
  const painted = (el: Element): boolean => {
    let is = seen.get(el);
    if (is === undefined) {
      const own = getComputedStyle(el), before = getComputedStyle(el, '::before');
      is = own.backgroundColor !== 'rgba(0, 0, 0, 0)' || own.backgroundImage !== 'none' || own.boxShadow !== 'none' || !['none', 'normal'].includes(before.content);
      seen.set(el, is);
    }
    return is;
  };
  const materialOf = (from: Element | null): Element | null => {
    for (let at = from; at; at = at.parentElement) if (MATERIAL.some((m) => at.classList.contains(m)) && painted(at)) return at;
    return null;
  };
  const onPlastic = [...document.querySelectorAll('.pr-haze, .pr-stone')]
    .filter((el) => el.getClientRects().length)
    .filter((el) => { const under = materialOf(el.parentElement); return !under || under.classList.contains('pr-plastic'); })
    .map(name);

  const tight: string[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (!node.textContent?.trim() || !parent || parent.closest('script, style, noscript, option, [inert], [aria-hidden=true], .visually-hidden, .example-ground, .tile-ground, .recipe-stage, .motion-stage')) continue;
    const surface = materialOf(parent);
    if (!surface || surface.classList.contains('pr-plastic')) continue;
    const style = getComputedStyle(parent);
    if (style.visibility !== 'visible' || parent.closest('label')?.clientWidth === 1) continue;
    /* Text that scrolls inside its surface meets the edge as it goes. */
    let scrolls = false;
    for (let at: Element | null = parent; at && at !== surface.parentElement; at = at.parentElement) if (at.scrollWidth > at.clientWidth + 1 || at.scrollHeight > at.clientHeight + 1) scrolls ||= getComputedStyle(at).overflow !== 'visible';
    if (scrolls) continue;
    const range = document.createRange(); range.selectNodeContents(node);
    const s = surface.getBoundingClientRect();
    for (const r of range.getClientRects()) {
      if (r.width < 2 || r.height < 2) continue;
      const gap = Math.min(r.left - s.left, s.right - r.right);
      if (gap < ROOM - 0.5) { tight.push(`${gap.toFixed(1)}px: "${node.textContent.trim().slice(0, 24)}" in ${name(surface)}`); break; }
    }
  }
  /* The site clips what is too wide, which also hides it from this number. */
  const roots = [document.documentElement, document.body];
  for (const el of roots) el.style.setProperty('overflow-x', 'visible', 'important');
  const wide = document.documentElement.scrollWidth - innerWidth;
  for (const el of roots) el.style.removeProperty('overflow-x');
  return { wide, onPlastic, tight };
}, room);

const server = spawn(process.execPath, [join(HERE, '../../../scripts/serve-static.ts'), OUT, String(PORT)], { stdio: 'ignore' });
/* Blur is most of the work. A Mac's graphics chip does it; a CI machine has none. */
const browser = await chromium.launch(process.platform === 'darwin' ? { channel: 'chromium', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] } : {});
const started = Date.now();
let measured = 0;
let placed = started;
try {
  for (let i = 0; i < 50; i += 1) {
    try { if ((await fetch(ORIGIN)).ok) break; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }

  const queue = [...pages];
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    let at = '';
    page.on('pageerror', (e) => failures.push(`${at}: ${String(e).split('\n')[0]}`));
    /* The Image page shows what a picture that doesn't load looks like. */
    page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/demo/missing.jpg')) failures.push(`${at}: ${r.status()} for ${r.url().replace(ORIGIN, '')}`); });
    for (let path = queue.shift(); path; path = queue.shift()) {
      at = path;
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(ORIGIN + path, { waitUntil: 'load' });
      await page.waitForFunction(() => document.fonts.status === 'loaded');
      if (PLANT) {
        await page.evaluate(() => {
          document.querySelectorAll('.platform')[0]!.classList.remove('pr-frost');
          document.querySelectorAll<HTMLElement>('.platform-plate')[1]!.style.paddingInline = '2px';
          document.querySelectorAll<HTMLElement>('.platform')[2]!.style.inlineSize = '2000px';
        });
      }
      const headings = await page.locator('main h1').count();
      if (headings !== 1 && path !== '/libraries/') failures.push(`${path}: ${headings} main headings`);
      const wrong = new Map<string, number[]>();
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() => new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); }));
        const { wide, onPlastic, tight } = await look(page, ROOM);
        const found = [...(wide > 0 ? [`${wide}px wider than the window`] : []), ...onPlastic.map((n) => `straight on Plastic: ${n}`), ...tight.map((n) => `text too near the edge, ${n}`)];
        for (const f of new Set(found)) wrong.set(f, [...(wrong.get(f) ?? []), width]);
      }
      for (const [what, widths] of wrong) failures.push(`${path} at ${widths.join(', ')}: ${what}`);
    }
    await page.close();
  }));

  placed = Date.now();

  /* Each page in every palette and mode, tall enough to hold all of it. */
  const themes = KINDS.flatMap((path) => PALETTES.flatMap((palette) => ['light', 'dark'].map((mode) => ({ path, palette, mode }))));
  const under = new Map<string, { worst: number; floor: number; at: string[] }>();
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 2400 } });
    await page.goto(`${ORIGIN}/llms.txt`);
    for (let job = themes.shift(); job; job = themes.shift()) {
      const { path, palette, mode } = job;
      /* Saved before the page opens, as a reader's own choice is. */
      await page.evaluate((env) => localStorage.setItem('prismata-docs-env', JSON.stringify(env)), { palette, mode });
      await page.goto(ORIGIN + path, { waitUntil: 'load' });
      await page.waitForFunction((wanted) => document.fonts.status === 'loaded' && !!document.querySelector(`.site-root[data-prismata-palette="${wanted.palette}"][data-prismata-mode="${wanted.mode}"], .site-root [data-prismata-palette="${wanted.palette}"][data-prismata-mode="${wanted.mode}"]`), { palette, mode });
      await page.addStyleTag({ content: `${HIDE_TEXT} .example-ground, .tile-ground, .recipe-stage, .motion-stage, .thumb { visibility: hidden !important; } .example-ground *, .tile-ground *, .recipe-stage *, .motion-stage * { visibility: hidden !important; }${PLANT ? ' .platform-status { color: var(--pr-edge) !important; }' : ''}` });
      await page.evaluate(() => new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); }));
      for (const { run, found, floor } of await contrasts(page)) {
        measured += 1;
        if (found >= floor - 0.05 || (run.baselineInk && found >= BASELINE_FLOOR)) continue;
        const key = `${path}: "${run.text}" (${run.where})`;
        const entry = under.get(key) ?? { worst: 99, floor, at: [] };
        entry.worst = Math.min(entry.worst, found);
        entry.at.push(`${palette} ${mode}`);
        under.set(key, entry);
      }
    }
    await page.close();
  }));
  for (const [key, { worst, floor, at }] of under) failures.push(`${key}: ${worst.toFixed(2)}:1, under ${floor}:1 in ${at.length} themes (${at.slice(0, 3).join(', ')})`);
} finally {
  await browser.close();
  server.kill();
}

if (PLANT) {
  const caught = ['straight on Plastic', 'too near the edge', 'wider than the window', ':1, under'].map((fault) => [fault, failures.some((f) => f.includes(fault))] as const);
  console.log(JSON.stringify({ suite: 'the built site, planted faults', caught: Object.fromEntries(caught) }, null, 2));
  process.exit(caught.every(([, found]) => found) ? 0 : 1);
}
console.log(JSON.stringify({ suite: 'the built site', pages: pages.length, widths: WIDTHS, palettes: KINDS.length ? PALETTES.length * 2 : 0, texts: measured, seconds: [Math.round((placed - started) / 1000), Math.round((Date.now() - placed) / 1000)], failures }, null, 2));
if (failures.length) process.exit(1);
