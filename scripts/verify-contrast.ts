/* Whether text can be read, in every palette and both modes.
 *
 * Every other gate once rendered the Prism palette in light. A label and the paint
 * under it can come from two rules that agree there, or that nobody compared:
 * core 4.0 gave a selected tab dark ink and left its pill the solid primary, and
 * the label read at 1.1 to 2.9:1 in all eight palettes with every gate green.
 *
 * So this opens each story once, takes it through the eight palettes in light
 * and dark, and measures every run of text a reader sees against the pixels
 * behind it: the colour as computed, the ground from a screenshot with the text
 * hidden. The floors are WCAG 2.2's (1.4.3): 4.5:1, or 3:1 for text of 24px, or
 * 18.66px in bold. Disabled controls are exempt there and here.
 *
 *   node scripts/verify-contrast.ts                    # Storybook on 6006
 *   CONTRAST_STORIES=actions- node scripts/verify-contrast.ts
 *   CONTRAST_PLANT=1 CONTRAST_STORIES=actions- node scripts/verify-contrast.ts   # must catch a fault
 */
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { HIDE_TEXT, contrasts } from './readable.ts';

const ORIGIN = process.env['STORYBOOK_ORIGIN'] ?? 'http://127.0.0.1:6006';
const ONLY = (process.env['CONTRAST_STORIES'] ?? '').split(',');
const PLANT = process.env['CONTRAST_PLANT'] === '1';
/* `2/3` measures the second of every three stories, so CI can share them out. */
const [PART = 1, PARTS = 1] = (process.env['CONTRAST_SHARD'] ?? '1/1').split('/').map(Number);
const PAGES = 6;

const flat = createRequire(import.meta.url)('@prismata/core/flat') as { palettes: Record<string, unknown> };
const PALETTES = Object.keys(flat.palettes);
const MODES = ['light', 'dark'] as const;

/* Ink the baseline itself draws straight on Plastic: a link in the primary
   colour (05 Navigation, Anchor), a line of text that acts (06 Typography, Truncate),
   a finished checkout step (09 Commerce, Checkout steps: 4.42 in Harbor's light)
   and a status word in its status ink. At the full
   colour atmosphere some palettes put these a little under 4.5:1. That is the
   baseline's to change, not this library's, so they are printed on every run and
   fail only below BASELINE_FLOOR, a little under the worst measured: 3.40, for a
   link at the top left of Plastic (22 December 2026; 3.68 before breadcrumbs took
   the board's link ink). */
const BASELINE_FLOOR = 3.35;

const index = await fetch(`${ORIGIN}/index.json`).then((response) => response.json() as Promise<{ entries: Record<string, { id: string; type: string }> }>);
const stories = Object.values(index.entries).filter((entry) => entry.type === 'story' && ONLY.some((start) => entry.id.startsWith(start))).map((entry) => entry.id)
  .filter((_id, at) => at % PARTS === PART - 1);

/* One line per story and text, with the palettes and modes it fails in. */
const under = new Map<string, { worst: number; floor: number; at: string[]; baselineInk: string | null }>();
const failures: string[] = [];
let measured = 0;
const browser = await chromium.launch();
const queue = [...stories];

async function worker(): Promise<void> {
  const page = await browser.newPage({ viewport: { width: 1100, height: 1400 }, reducedMotion: 'reduce' });
  for (let id = queue.shift(); id; id = queue.shift()) {
    try {
      await page.goto(`${ORIGIN}/iframe.html?id=${id}&viewMode=story`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#storybook-root > *', { state: 'attached', timeout: 45_000 });
      /* A story can act once it is drawn: open a palette, type, close it again. Text
         measured during that is read against whatever has moved under it since. */
      await page.waitForFunction(() => {
        const phase = (window as unknown as { __STORYBOOK_PREVIEW__?: { currentRender?: { phase?: string } } }).__STORYBOOK_PREVIEW__?.currentRender?.phase;
        return phase === undefined || ['completed', 'finished', 'aborted', 'errored'].includes(phase);
      }, undefined, { timeout: 20_000 });
      await page.addStyleTag({ content: HIDE_TEXT });
      if (PLANT) await page.addStyleTag({ content: '.pr-button { color: color-mix(in srgb, var(--pr-surface), var(--pr-text) 20%) !important; }' });
      for (const palette of PALETTES) for (const mode of MODES) {
        await page.evaluate(async (globals) => {
          (window as unknown as { __STORYBOOK_PREVIEW__: { channel: { emit: (event: string, payload: unknown) => void } } }).__STORYBOOK_PREVIEW__.channel.emit('updateGlobals', { globals });
          const scope = (): Element | null => document.querySelector('[data-prismata-palette]');
          for (let frame = 0; frame < 60; frame += 1) {
            await new Promise(requestAnimationFrame);
            if (scope()?.getAttribute('data-prismata-palette') === globals.palette && scope()?.getAttribute('data-prismata-mode') === globals.mode) break;
          }
          await new Promise(requestAnimationFrame);
        }, { palette, mode });
        const seen = await contrasts(page);
        if (!seen.length) break;
        for (const { run, found, floor } of seen) {
          measured += 1;
          if (found >= floor - 0.05) continue;
          const key = `${id} "${run.text}" (${run.where})`;
          const entry = under.get(key) ?? { worst: 99, floor, at: [], baselineInk: run.baselineInk };
          entry.worst = Math.min(entry.worst, found);
          entry.at.push(`${palette} ${mode} ${found.toFixed(2)}`);
          under.set(key, entry);
        }
      }
    } catch (error) {
      failures.push(`${id}: could not be measured (${(error as Error).message.split('\n')[0]})`);
    }
  }
  await page.close();
}
await Promise.all(Array.from({ length: PAGES }, () => worker()));
await browser.close();

const baseline: string[] = [];
for (const [key, { worst, floor, at, baselineInk }] of [...under].sort((a, b) => a[1].worst - b[1].worst)) {
  (baselineInk && worst >= BASELINE_FLOOR ? baseline : failures).push(`${baselineInk ? `[${baselineInk}] ` : ''}${key}: ${worst.toFixed(2)}:1 at worst, under ${floor}:1 in ${at.length} of ${PALETTES.length * MODES.length} (${at.slice(0, 4).join(', ')}${at.length > 4 ? ', …' : ''})`);
}
if (PLANT) {
  const caught = failures.some((line) => line.includes('pr-button'));
  console.log(JSON.stringify({ suite: 'readable text, planted fault', caught }, null, 2));
  process.exit(caught ? 0 : 1);
}
console.log(JSON.stringify({ suite: 'readable text (WCAG 1.4.3)', stories: stories.length, palettes: PALETTES.length, modes: MODES.length, measured, drawnByTheBaseline: baseline, failures }, null, 2));
if (failures.length) process.exit(1);
