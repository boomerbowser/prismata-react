'use client';

/* Core's loading ring on its own, making room for itself (c67pj).
 *
 * A row, a card or a summary held while its work runs carries `aria-busy`, and the
 * ring is its child (`.pr-loading-ring`). Mounted by a condition it lands in a row
 * already laid out without it, and everything beside it jumps. This one opens from
 * nothing to its size and closes again, on the clock of the slot core opens in a
 * button, and leaves the tree once it has closed.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cx } from '../styles/cx.js';
import { slotTiming } from '../motion/useFitMotion.js';
import { usePrismataTheme } from '../theme/PrismataProvider.js';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface LoadingRingProps {
  /** Whether the work is running. The parent carries `aria-busy` for the same time. */
  busy: boolean;
  className?: string;
}

export function LoadingRing({ busy, className }: LoadingRingProps): React.JSX.Element | null {
  const { reduceMotion, resolveDuration } = usePrismataTheme();
  const ring = useRef<HTMLSpanElement | null>(null);
  const [present, setPresent] = useState(busy);
  const was = useRef(busy);
  /* Mounted by this render as the work starts, and by the effect below until closed. */
  if (busy && !present) setPresent(true);

  useIsomorphicLayoutEffect(() => {
    const element = ring.current;
    if (was.current === busy) return undefined;
    was.current = busy;
    if (!element) return undefined;
    const done = (): void => { if (!busy) setPresent(false); };
    const css = getComputedStyle(element);
    const { duration, delay, easing } = slotTiming(css, busy ? 'enter' : 'exit', resolveDuration);
    if (reduceMotion || duration === 0 || typeof element.animate !== 'function') { done(); return undefined; }
    /* The parent's gap opens with the ring, or its neighbour would still step by it:
       beside the ring in a row, and below it in a column. */
    const parent = element.parentElement ? getComputedStyle(element.parentElement) : null;
    const stacked = parent !== null && (parent.display.endsWith('grid') || parent.flexDirection.startsWith('column'));
    const gap = Number.parseFloat((stacked ? parent?.rowGap : parent?.columnGap) ?? '') || 0;
    const closed: Keyframe = stacked ? { height: '0px', marginBlockEnd: `${-gap}px` } : { width: '0px', marginInlineEnd: `${-gap}px` };
    const open: Keyframe = stacked ? { height: css.height, marginBlockEnd: css.marginBlockEnd } : { width: css.width, marginInlineEnd: css.marginInlineEnd };
    const animation = element.animate(busy ? [closed, open] : [open, closed], { duration, delay, easing, fill: 'both' });
    animation.onfinish = () => { if (busy) animation.cancel(); else done(); };
    return () => { animation.onfinish = null; animation.cancel(); };
  }, [busy, reduceMotion, resolveDuration]);

  return present ? <span ref={ring} className={cx('pr-loading-ring', className)} aria-hidden="true" /> : null;
}
