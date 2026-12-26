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
import { inflateSync } from 'node:zlib';
import { chromium, type Page } from 'playwright';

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

type RGB = [number, number, number];

/* A run of text: where it is, its colour with every ancestor's opacity in it. */
interface Run { text: string; where: string; x: number; y: number; width: number; height: number; colour: [number, number, number, number]; large: boolean; baselineInk: string | null }

/** A PNG as Playwright writes it (8-bit RGB or RGBA, not interlaced), decoded. */
function decode(png: Buffer): { width: number; height: number; at: (x: number, y: number) => RGB } {
  let width = 0, height = 0, channels = 4;
  const parts: Buffer[] = [];
  for (let at = 8; at < png.length;) {
    const length = png.readUInt32BE(at), type = png.toString('latin1', at + 4, at + 8), body = png.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0); height = body.readUInt32BE(4);
      if (body[8] !== 8 || body[12] !== 0 || (body[9] !== 2 && body[9] !== 6)) throw new Error('an unexpected kind of PNG');
      channels = body[9] === 6 ? 4 : 3;
    } else if (type === 'IDAT') parts.push(body);
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(parts)), stride = width * channels, out = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)]!, from = y * (stride + 1) + 1, to = y * stride;
    for (let i = 0; i < stride; i += 1) {
      const left = i >= channels ? out[to + i - channels]! : 0, up = y ? out[to + i - stride]! : 0;
      const corner = y && i >= channels ? out[to + i - stride - channels]! : 0;
      let add = 0;
      if (filter === 1) add = left;
      else if (filter === 2) add = up;
      else if (filter === 3) add = (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - corner, a = Math.abs(p - left), b = Math.abs(p - up), c = Math.abs(p - corner);
        add = a <= b && a <= c ? left : b <= c ? up : corner;
      }
      out[to + i] = (raw[from + i]! + add) & 255;
    }
  }
  return { width, height, at: (x, y) => { const i = y * stride + x * channels; return [out[i]!, out[i + 1]!, out[i + 2]!]; } };
}

const channel = (value: number): number => { const c = value / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const luminance = ([r, g, b]: RGB): number => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
const ratio = (a: RGB, b: RGB): number => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/* The text a reader sees: visible, inside the window, on top where it stands, not
   part of a disabled control, not there for assistive technology alone. */
async function runs(page: Page): Promise<Run[]> {
  return page.evaluate(() => {
    const canvas = document.createElement('canvas'); canvas.width = 1; canvas.height = 1;
    const ink = canvas.getContext('2d', { willReadFrequently: true })!;
    const parsed = new Map<string, [number, number, number, number]>();
    const rgba = (colour: string): [number, number, number, number] => {
      let found = parsed.get(colour);
      if (!found) {
        ink.clearRect(0, 0, 1, 1); ink.fillStyle = colour; ink.fillRect(0, 0, 1, 1);
        const [r = 0, g = 0, b = 0, a = 0] = ink.getImageData(0, 0, 1, 1).data;
        found = [r, g, b, a / 255]; parsed.set(colour, found);
      }
      return found;
    };
    const out: Run[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim(), parent = node.parentElement;
      if (!text || !parent || parent.closest('script,style,noscript,title,desc,option')) continue;
      if (parent.closest(':disabled,[aria-disabled=true],[data-disabled],[inert]')) continue;
      const style = getComputedStyle(parent);
      if (style.visibility !== 'visible') continue;
      /* What the reader can see of it: the window, less whatever an ancestor clips. */
      let opacity = 1, hidden = false, seenLeft = 0, seenTop = 0, seenRight = innerWidth, seenBottom = innerHeight;
      for (let at: Element | null = parent; at; at = at.parentElement) {
        const s = getComputedStyle(at), box = at.getBoundingClientRect();
        opacity *= Number(s.opacity);
        if (s.overflow !== 'visible' && (box.width <= 1 || box.height <= 1)) hidden = true;
        if (s.overflow !== 'visible' && s.display !== 'contents' && at !== document.documentElement && at !== document.body) {
          seenLeft = Math.max(seenLeft, box.left); seenTop = Math.max(seenTop, box.top); seenRight = Math.min(seenRight, box.right); seenBottom = Math.min(seenBottom, box.bottom);
        }
      }
      if (hidden || opacity < 0.05) continue;
      const range = document.createRange(); range.selectNodeContents(node);
      const box = [...range.getClientRects()].find((r) => r.width > 2 && r.height > 2);
      if (!box) continue;
      const x = Math.max(seenLeft, box.left), y = Math.max(seenTop, box.top), right = Math.min(seenRight, box.right), bottom = Math.min(seenBottom, box.bottom);
      /* A sliver of a run at the edge of a scroller is not something anyone reads. */
      if (right - x < 3 || bottom - y < box.height * 0.6) continue;
      /* Covered (a page beneath a dialog, a clipped row): the reader sees what is on top. */
      const top = document.elementsFromPoint((x + right) / 2, (y + bottom) / 2).find((el) => getComputedStyle(el).pointerEvents !== 'none');
      if (top && !(parent.contains(top) || top.contains(parent))) continue;
      const [r, g, b, a] = rgba(parent instanceof SVGElement ? style.fill : style.color);
      if (a * opacity < 0.05) continue;
      const size = Number.parseFloat(style.fontSize);
      const root = getComputedStyle(parent), same = (name: string): boolean => {
        const value = root.getPropertyValue(name).trim();
        return value !== '' && rgba(value).join() === [r, g, b, a].join();
      };
      const baselineInk = parent.closest('a, button.pr-bare') && same('--pr-primary') ? 'link in --pr-primary'
        : parent.closest('[data-state="complete"]') && same('--pr-primary') ? 'finished step in --pr-primary'
        /* The bulge a hovered action shows is drawn over its pad and under its label, and its
           light half takes a white label under 4.5:1 in the light modes (26 December 2026). */
        : parent.closest('.pr-button.primary[data-prismata-state="convex"], .pr-button.secondary[data-prismata-state="convex"]') ? 'label on the hovered bulge'
        : ['--pr-danger-ink', '--pr-success-ink', '--pr-attention-ink', '--pr-info-ink'].find(same) ?? null;
      out.push({
        text: text.slice(0, 32), where: (parent.closest('[class*="pr-"]')?.className.toString() ?? parent.tagName).replace(/_\w+_\w+_\d+/g, '').trim().slice(0, 40) || parent.tagName.toLowerCase(),
        baselineInk, x, y, width: right - x, height: bottom - y, colour: [r, g, b, a * opacity],
        large: size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700),
      });
    }
    return out;
  });
}

/** The run's contrast: the middle value over a grid of the pixels behind it, so
 *  a hairline or a corner of a photograph does not decide it. */
function measure(run: Run, shot: ReturnType<typeof decode>): number {
  const found: number[] = [];
  const [r, g, b, a] = run.colour;
  for (let i = 0; i < 9; i += 1) for (let j = 0; j < 5; j += 1) {
    const ground = shot.at(Math.min(shot.width - 1, Math.floor(run.x + (run.width * (i + 0.5)) / 9)), Math.min(shot.height - 1, Math.floor(run.y + (run.height * (j + 0.5)) / 5)));
    const seen: RGB = [r * a + ground[0] * (1 - a), g * a + ground[1] * (1 - a), b * a + ground[2] * (1 - a)];
    found.push(ratio(seen, ground));
  }
  return found.sort((x, y) => x - y)[Math.floor(found.length / 2)]!;
}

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
      await page.addStyleTag({ content: '*,*::before,*::after { transition: none !important; animation: none !important; caret-color: transparent !important; } [data-hide-text] *:not(#x) { -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; } [data-hide-text] svg text, [data-hide-text] svg tspan { fill: transparent !important; }' });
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
        const seen = await runs(page);
        if (!seen.length) break;
        await page.evaluate(() => { document.documentElement.setAttribute('data-hide-text', ''); });
        /* Only the part of the window that holds text is taken and decoded. */
        const x = Math.floor(Math.min(...seen.map((run) => run.x))), y = Math.floor(Math.min(...seen.map((run) => run.y)));
        const clip = { x, y, width: Math.ceil(Math.max(...seen.map((run) => run.x + run.width))) - x, height: Math.ceil(Math.max(...seen.map((run) => run.y + run.height))) - y };
        const shot = decode(await page.screenshot({ scale: 'css', animations: 'allow', clip }));
        await page.evaluate(() => { document.documentElement.removeAttribute('data-hide-text'); });
        for (const run of seen) {
          measured += 1;
          const found = measure({ ...run, x: run.x - x, y: run.y - y }, shot), floor = run.large ? 3 : 4.5;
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
