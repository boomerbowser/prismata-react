/* How far the float shadow reaches past the side of the surface that casts it.
 *
 * A box that clips its content (a vertical scroll area clips its inline sides,
 * because CSS cannot scroll one axis and leave the other visible) cuts the float
 * shadow of a control placed against its edge. With no surface of its own at
 * that edge, the shadow ends in a hard line in mid-air. A scroll area insets its
 * content by this reach, so the shadow has faded before the clip.
 *
 * The reach is read from the float shadow Prismata's resolver produced for this
 * theme, not restated (CONTRACT §1). Elevation scales the shadow, so the reach
 * follows it. A Gaussian blur of radius `b` has all but about 2% of its ink
 * within `b` of the shape it blurs, so each outer shadow reaches its horizontal
 * offset plus its blur plus its spread. Inset shadows paint inside the surface
 * and reach nothing.
 *
 * Returns null for a value it cannot read, so the caller publishes nothing and
 * the stylesheet's fallback (no inset, the layout before this existed) holds. */
export function floatReachInline(shadow: string | undefined): number | null {
  if (!shadow) return null;
  const layers: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of shadow) {
    if (ch === '(') depth += 1;
    if (ch === ')') depth -= 1;
    if (ch === ',' && depth === 0) { layers.push(current); current = ''; } else current += ch;
  }
  layers.push(current);

  let reach: number | null = null;
  for (const layer of layers) {
    if (/\binset\b/.test(layer)) continue;
    /* Colours out first: a function's arguments and a hex value are numbers too. */
    const lengths = layer.replace(/[a-z-]+\([^)]*\)|#[0-9a-f]+/gi, ' ').match(/-?\d*\.?\d+(?:px)?/g);
    if (!lengths || lengths.length < 2) return null;
    const [x = 0, , blur = 0, spread = 0] = lengths.map(Number.parseFloat);
    if ([x, blur, spread].some((n) => !Number.isFinite(n))) return null;
    reach = Math.max(reach ?? 0, Math.abs(x) + blur + spread);
  }
  return reach === null ? null : Math.ceil(reach);
}
