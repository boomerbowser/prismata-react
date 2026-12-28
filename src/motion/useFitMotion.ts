/* A control takes the width of a label that changed (growth pattern B: "Copy" becomes
 * "Copied").
 *
 * Core opens the loading ring's slot in CSS. CSS cannot animate a width that comes from
 * the content, so this does that part, on the same clock as the slot:
 * `--pr-loading-enter-width-*` to grow and `--pr-loading-exit-width-*` to shrink.
 *
 * Only for a component whose growth core lists (`grows`). A button that merely gains an
 * icon is not drawn yet (CONTRACT 12), so `Button` itself doesn't use it.
 *
 * The size is measured after each commit and compared with the size before it.
 * An element that fills its container does not change size, so it does not move,
 * and neither does one resized by the page around it. Reduced motion takes the
 * new size at once.
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePrismataTheme } from '../theme/PrismataProvider.js';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const milliseconds = (text: string, fallback: number): number => {
  const value = Number.parseFloat(text);
  if (!Number.isFinite(value)) return fallback;
  return /[\d.]s$/.test(text.trim()) ? value * 1000 : value;
};

/** The clock of core's loading slot, which every such change keeps: `enter` to make
 *  room, `exit` to give it back. */
export function slotTiming(
  css: CSSStyleDeclaration, way: 'enter' | 'exit', resolveDuration: (base: number) => number,
): { duration: number; delay: number; easing: string } {
  return {
    duration: resolveDuration(milliseconds(css.getPropertyValue(`--pr-loading-${way}-width-duration`), 293.33)),
    delay: resolveDuration(milliseconds(css.getPropertyValue(`--pr-loading-${way}-width-delay`), way === 'exit' ? 80 : 0)),
    easing: css.getPropertyValue(`--pr-ease-${way === 'enter' ? 'enter' : 'settle'}`).trim() || 'ease-out',
  };
}

export function useFitMotion(ref: { readonly current: Element | null }): void {
  const { reduceMotion, resolveDuration } = usePrismataTheme();
  const settled = useRef<number | null>(null);
  const running = useRef<Animation | null>(null);

  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (!(element instanceof HTMLElement)) return;
    /* Interrupted, it turns from the size it is seen at. */
    const before = running.current ? element.offsetWidth : settled.current;
    running.current?.cancel();
    running.current = null;
    const css = getComputedStyle(element);
    /* Core may be opening or closing the loading ring's slot in this same commit, on
       its own transition, which has only just begun. The size to reach is the one
       after it. When the slot is all that changed, that transition is the movement. */
    const measured = element.offsetWidth;
    const slot = css.display.endsWith('grid') && element.querySelector(':scope > .pr-loading-ring')
      ? (Number.parseFloat(css.getPropertyValue('--_slot')) || 0) - (Number.parseFloat(css.gridTemplateColumns) || 0) : 0;
    const after = measured + slot;
    settled.current = after;
    if (before !== null && Math.abs(measured - before) < 1) return;
    if (before === null || before === 0 || after === 0 || Math.abs(after - before) < 1) return;
    if (reduceMotion || typeof element.animate !== 'function') return;

    const { duration, delay, easing } = slotTiming(css, after > before ? 'enter' : 'exit', resolveDuration);
    if (duration === 0) return;
    const edges = css.boxSizing === 'border-box' ? 0
      : [css.paddingLeft, css.paddingRight, css.borderLeftWidth, css.borderRightWidth].reduce((sum, one) => sum + (Number.parseFloat(one) || 0), 0);
    /* Clipped to its own edge while it moves, so words that arrive are uncovered by
       the control and never stand outside it. Its own shadow and ring are not clipped. */
    const at = (width: number): Keyframe => ({ width: `${width - edges}px`, minWidth: '0px', overflow: 'clip', whiteSpace: 'nowrap' });
    const animation = element.animate([at(before), at(after)], {
      duration,
      delay,
      easing,
      fill: 'backwards',
    });
    running.current = animation;
    animation.onfinish = () => { if (running.current === animation) running.current = null; };
  });

  /* The page can resize it between commits, and that is not its content changing. */
  useEffect(() => {
    const element = ref.current;
    if (!(element instanceof HTMLElement) || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => { if (!running.current) settled.current = element.offsetWidth; });
    observer.observe(element);
    return () => { observer.disconnect(); running.current?.cancel(); };
  }, [ref]);
}
