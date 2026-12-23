/* Whether every segment fits (CONTRACT 10: a segmented control becomes a select below
 * the width where they all do). The strip's own width is kept while the select is up,
 * so the control knows when there is room again.
 */
import { useEffect, useState, type RefObject } from 'react';

export function useSegmentsFit(holder: RefObject<HTMLElement | null>, segments: string): { fits: boolean; needs: number } {
  const [{ fits, needs, of }, set] = useState({ fits: true, needs: 0, of: segments });
  /* Other segments have another width, so they are drawn once to be measured. */
  const current = of === segments;
  useEffect(() => {
    const element = holder.current;
    if (!element || typeof ResizeObserver === 'undefined') return undefined;
    const measure = (): void => {
      const strip = element.querySelector<HTMLElement>('[data-segments]');
      set((last) => {
        const width = strip ? strip.offsetWidth : last.needs;
        const next = { fits: width <= element.clientWidth + 1, needs: width, of: segments };
        return next.fits === last.fits && next.needs === last.needs && last.of === segments ? last : next;
      });
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(element);
    /* And the strip, whose width moves when its font arrives. */
    const strip = element.querySelector('[data-segments]');
    if (strip) sizes.observe(strip);
    measure();
    return () => { sizes.disconnect(); };
  }, [holder, segments, fits]);
  return { fits: current ? fits : true, needs };
}
