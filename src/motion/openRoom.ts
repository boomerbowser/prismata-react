/* Room that opens under a component, and closes again (growth patterns D, E and F).
 *
 * A message or a row that arrives makes its component taller, and what follows moves
 * down with it. The recipe on the element says how it appears; this opens the space it
 * appears in, on the same clock. The parent's gap opens with it, or everything below
 * would still step by that much.
 */
export function openRoom(
  element: HTMLElement, way: 'open' | 'close', timing: { duration: number; delay?: number },
): Animation | null {
  if (timing.duration === 0 || typeof element.animate !== 'function') return null;
  const css = getComputedStyle(element);
  const parent = element.parentElement ? getComputedStyle(element.parentElement) : null;
  const gap = Number.parseFloat(parent?.rowGap ?? '') || 0;
  /* The gap is given back at the end. `clip`, with room for the shadow a row casts, so
     its edge is not cut off square on the way. */
  const clipped = { overflow: 'clip', overflowClipMargin: '16px' }; // prismata-allow-literal: the raised shadow's reach
  const closed: Keyframe = {
    ...clipped, height: '0px', minHeight: '0px', paddingBlock: '0px', borderBlockWidth: '0px',
    marginBlockStart: '0px', marginBlockEnd: `${-gap}px`,
  };
  const open: Keyframe = {
    ...clipped, height: css.height, minHeight: '0px', paddingBlock: `${css.paddingBlockStart} ${css.paddingBlockEnd}`,
    borderBlockWidth: `${css.borderBlockStartWidth} ${css.borderBlockEndWidth}`,
    marginBlockStart: css.marginBlockStart, marginBlockEnd: css.marginBlockEnd,
  };
  return element.animate(way === 'open' ? [closed, open] : [open, closed], {
    duration: timing.duration,
    delay: timing.delay ?? 0,
    easing: css.getPropertyValue(way === 'open' ? '--pr-ease-enter' : '--pr-ease-settle').trim() || 'ease-out',
    fill: way === 'open' ? 'backwards' : 'both',
  });
}
