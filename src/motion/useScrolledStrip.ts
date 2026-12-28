/* A strip that scrolls when its controls don't fit, and keeps the chosen one in view.
 *
 * Core's sizing says what a tab strip does with too little room (CONTRACT 10: tabs,
 * `below: scroll`), and leaves the library to keep the selected tab visible. The strip
 * is marked `data-scrolls` only while it overflows, so one with room keeps its focus
 * glow and its shadows uncut.
 *
 * It moves the strip's own scroll position. `scrollIntoView` would also scroll the page
 * to a strip that is off screen, which nobody asked for by loading it.
 */
import { useEffect } from 'react';

export function useScrolledStrip(strip: HTMLElement | null, chosen: string): void {
  useEffect(() => {
    if (!strip || typeof ResizeObserver === 'undefined') return undefined;
    const reveal = (): void => {
      strip.toggleAttribute('data-scrolls', strip.scrollWidth > strip.clientWidth + 1);
      const target = strip.querySelector<HTMLElement>(chosen);
      if (!target || !strip.hasAttribute('data-scrolls')) return;
      const box = strip.getBoundingClientRect(), at = target.getBoundingClientRect();
      const edge = Number.parseFloat(getComputedStyle(strip).paddingInlineStart) || 0;
      const before = box.left + strip.clientLeft + edge - at.left;
      const after = at.right - (box.right - strip.clientLeft - edge);
      if (before > 0) strip.scrollLeft -= before;
      else if (after > 0) strip.scrollLeft += after;
    };
    const sizes = new ResizeObserver(reveal);
    sizes.observe(strip);
    const choice = new MutationObserver(reveal);
    choice.observe(strip, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-selected'] });
    reveal();
    return () => { sizes.disconnect(); choice.disconnect(); };
  }, [strip, chosen]);
}
