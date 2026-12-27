/* Whether a run of text can be read: what a reader sees of it, and its contrast
 * with the pixels behind it. `verify-contrast.ts` asks it of every story, and
 * the documentation site's `check-site.ts` of the built site. */
import { inflateSync } from 'node:zlib';
import type { Page } from 'playwright';

export type RGB = [number, number, number];

/* A run of text: where it is, its colour with every ancestor's opacity in it. */
export interface Run { text: string; where: string; x: number; y: number; width: number; height: number; colour: [number, number, number, number]; large: boolean; baselineInk: string | null }

/** A PNG as Playwright writes it (8-bit RGB or RGBA, not interlaced), decoded. */
export function decode(png: Buffer): { width: number; height: number; at: (x: number, y: number) => RGB } {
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
export const ratio = (a: RGB, b: RGB): number => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/* The text a reader sees: visible, inside the window, on top where it stands, not
   part of a disabled control, not there for assistive technology alone. */
export async function runs(page: Page): Promise<Run[]> {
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
export function measure(run: Run, shot: ReturnType<typeof decode>): number {
  const found: number[] = [];
  const [r, g, b, a] = run.colour;
  for (let i = 0; i < 9; i += 1) for (let j = 0; j < 5; j += 1) {
    const ground = shot.at(Math.min(shot.width - 1, Math.floor(run.x + (run.width * (i + 0.5)) / 9)), Math.min(shot.height - 1, Math.floor(run.y + (run.height * (j + 0.5)) / 5)));
    const seen: RGB = [r * a + ground[0] * (1 - a), g * a + ground[1] * (1 - a), b * a + ground[2] * (1 - a)];
    found.push(ratio(seen, ground));
  }
  return found.sort((x, y) => x - y)[Math.floor(found.length / 2)]!;
}

/** Added to a page before it is measured: nothing moves, and the attribute
 *  `data-hide-text` on the root leaves every ground and no text. */
export const HIDE_TEXT = '*,*::before,*::after { transition: none !important; animation: none !important; caret-color: transparent !important; } [data-hide-text] *:not(#x) { -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; } [data-hide-text] svg text, [data-hide-text] svg tspan { fill: transparent !important; }';

/** Every run in the window with its contrast. The page has HIDE_TEXT. */
export async function contrasts(page: Page): Promise<{ run: Run; found: number; floor: number }[]> {
  const seen = await runs(page);
  if (!seen.length) return [];
  await page.evaluate(() => { document.documentElement.setAttribute('data-hide-text', ''); });
  /* Only the part of the window that holds text is taken and decoded. */
  const x = Math.floor(Math.min(...seen.map((run) => run.x))), y = Math.floor(Math.min(...seen.map((run) => run.y)));
  const clip = { x, y, width: Math.ceil(Math.max(...seen.map((run) => run.x + run.width))) - x, height: Math.ceil(Math.max(...seen.map((run) => run.y + run.height))) - y };
  const shot = decode(await page.screenshot({ scale: 'css', animations: 'allow', clip }));
  await page.evaluate(() => { document.documentElement.removeAttribute('data-hide-text'); });
  return seen.map((run) => ({ run, found: measure({ ...run, x: run.x - x, y: run.y - y }, shot), floor: run.large ? 3 : 4.5 }));
}
