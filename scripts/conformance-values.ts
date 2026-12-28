/* Reading and comparing the values Prismata's baseline draws, for the conformance
 * check and the script that writes its reference.
 *
 * Ported from the runner core's web conformance report used (B-7, 20 December 2026),
 * so React is measured the way core was. The tolerances are the ones Meridian chose
 * for the web (P-51 A).
 */
export const PALETTES = ['prism', 'fuchsia', 'ember', 'ion', 'harbor', 'cobalt', 'graphite', 'fog'] as const;
export const MODES = ['light', 'dark'] as const;
export type Mode = (typeof MODES)[number];

/* Exact values: 0.01px, and one step of 255. */
export const TOLERANCE = { px: 0.01, alpha: 1 / 255, channel: 1 };
/* How far a depth reading may be from the ruled one, in L*. */
export const DEPTH: Record<Mode, number> = { light: 1.0, dark: 1.5 };

export interface Reading { light: number; dark: number; ruledAsDrawn: boolean }
export interface Reference {
  /** The release of core whose baseline these were read from. */
  core: string;
  /** Per palette and mode: each button value, written as CSS has to write it to paint what the boards draw. */
  values: Record<string, Record<Mode, Record<string, string>>>;
  /** Per palette and mode: the rim, as the top layer of a standalone button's list. */
  rims: Record<string, Record<Mode, string>>;
  /** "palette variant state part": the ruled depth reading (R-51 1a). */
  depth: Record<string, Reading>;
  /** The motion tokens in milliseconds, as ruled (R-42, R-45). */
  motion: Record<'press' | 'state' | 'spatial' | 'exit' | 'flow', number>;
}

type Colour = [number, number, number, number];
interface Layer { inset: boolean; x: number; y: number; blur: number; spread: number; c: Colour }

const clean = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '');

export function splitTop(css: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of css) {
    if (ch === '(') depth += 1;
    if (ch === ')') depth -= 1;
    if (ch === ',' && depth === 0) { out.push(current.trim()); current = ''; } else current += ch;
  }
  if (current.trim()) out.push(current.trim());
  return out;
}

function colour(text: string): Colour {
  const hex = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(text);
  if (hex) {
    const at = (i: number): number => parseInt(hex[1]!.slice(i, i + 2), 16);
    return [at(0), at(2), at(4), hex[2] ? parseInt(hex[2], 16) / 255 : 1];
  }
  const rgb = /^rgba?\(([^)]*)\)$/.exec(text);
  if (!rgb) throw new Error(`not a colour this reads: ${text}`);
  const parts = rgb[1]!.replace('/', ' ').split(/[\s,]+/).filter(Boolean).map(Number);
  return [parts[0]!, parts[1]!, parts[2]!, parts[3] ?? 1];
}
const COLOUR = /(rgba?\([^)]*\)|#[0-9a-f]{6,8})/i;

/* Layers with no alpha draw nothing. Core keeps them so every state has the same
   number of layers to animate between. */
function shadows(css: string): Layer[] {
  if (!css || css === 'none') return [];
  return splitTop(clean(css)).map((layer) => {
    const found = COLOUR.exec(layer)?.[1];
    const n = layer.replace(found ?? '', '').replace('inset', '').trim().split(/\s+/).filter(Boolean).map(parseFloat);
    return { inset: /\binset\b/.test(layer), x: n[0] ?? 0, y: n[1] ?? 0, blur: n[2] ?? 0, spread: n[3] ?? 0, c: found ? colour(found) : [0, 0, 0, 1] as Colour };
  }).filter((layer) => layer.c[3] > 0);
}
const sameColour = (a: Colour, b: Colour): boolean =>
  [0, 1, 2].every((i) => Math.abs(a[i]! - b[i]!) <= TOLERANCE.channel) && Math.abs(a[3] - b[3]) <= TOLERANCE.alpha + 1e-9;
const sameLayer = (a: Layer, b: Layer): boolean =>
  a.inset === b.inset && (['x', 'y', 'blur', 'spread'] as const).every((k) => Math.abs(a[k] - b[k]) <= TOLERANCE.px) && sameColour(a.c, b.c);

export interface Verdict { ok: boolean; why?: string }

/* The same layers, painted in the same order. An outer shadow paints only outside
   the border box and an inset one only inside it, so order matters within each
   kind and not between them. */
function compareShadows(got: string, want: string): Verdict {
  for (const inset of [true, false]) {
    const g = shadows(got).filter((l) => l.inset === inset);
    const w = shadows(want).filter((l) => l.inset === inset);
    if (g.length !== w.length) return { ok: false, why: `${g.length} ${inset ? 'inner' : 'outer'} layers against ${w.length}` };
    const off = w.findIndex((layer, i) => !sameLayer(g[i]!, layer));
    if (off >= 0) return { ok: false, why: `${inset ? 'inner' : 'outer'} layer ${off + 1} is ${JSON.stringify(g[off])} against ${JSON.stringify(w[off])}` };
  }
  return { ok: true };
}

/* A gradient as each renderer draws it, sampled down its length. Sketch mixes
   colour and alpha apart; CSS mixes them premultiplied. Compared premultiplied. */
interface Stop { c: Colour; at: number }
function stops(css: string): Stop[] {
  const body = /gradient\(([\s\S]*)\)$/.exec(clean(css).trim())?.[1];
  if (!body) throw new Error(`not a gradient: ${css}`);
  return splitTop(body).slice(1).map((part) => {
    const found = COLOUR.exec(part)![1]!;
    return { c: colour(found), at: parseFloat(part.replace(found, '')) / 100 };
  });
}
function sample(list: Stop[], t: number, straight: boolean): number[] {
  let i = list.findIndex((s) => s.at >= t);
  if (i <= 0) i = i < 0 ? list.length - 1 : 1;
  const a = list[i - 1]!;
  const b = list[i]!;
  const u = b.at === a.at ? 0 : Math.min(1, Math.max(0, (t - a.at) / (b.at - a.at)));
  const alpha = a.c[3] + (b.c[3] - a.c[3]) * u;
  const mixed = [0, 1, 2].map((k) => (straight
    ? (a.c[k]! + (b.c[k]! - a.c[k]!) * u) * alpha
    : a.c[k]! * a.c[3] + (b.c[k]! * b.c[3] - a.c[k]! * a.c[3]) * u));
  return [...mixed, alpha];
}
function compareGradients(got: string, want: string): Verdict {
  const g = stops(got);
  const w = stops(want);
  let channel = 0;
  let alpha = 0;
  for (let k = 0; k <= 200; k += 1) {
    const x = sample(g, k / 200, false);
    const y = sample(w, k / 200, true);
    channel = Math.max(channel, ...[0, 1, 2].map((j) => Math.abs(x[j]! - y[j]!)));
    alpha = Math.max(alpha, Math.abs(x[3]! - y[3]!));
  }
  const ok = channel <= TOLERANCE.channel && alpha <= TOLERANCE.alpha + 1e-9;
  return ok ? { ok } : { ok, why: `a channel is off by ${channel.toFixed(2)}, alpha by ${alpha.toFixed(4)}` };
}

/* Any other value: its numbers, in order. */
function compareNumbers(got: string, want: string): Verdict {
  const read = (css: string): number[] => [...clean(css).matchAll(/-?\d*\.?\d+/g)].map((m) => parseFloat(m[0]));
  const g = read(got);
  const w = read(want);
  const ok = g.length === w.length && w.length > 0 && w.every((n, i) => Math.abs(g[i]! - n) <= TOLERANCE.px);
  return ok ? { ok } : { ok, why: `${got || 'nothing'} against ${want}` };
}

/** Whether a value React paints is the one the boards draw. */
export function compareValue(name: string, got: string, want: string): Verdict {
  if (!got) return { ok: false, why: 'it is not set' };
  if (/(shadow|glass)$/.test(name)) return compareShadows(got, want);
  if (/gradient\(/.test(want)) return /gradient\(/.test(got) ? compareGradients(got, want) : { ok: false, why: `${got} is no gradient` };
  return compareNumbers(got, want);
}
