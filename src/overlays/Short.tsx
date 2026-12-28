'use client';

/* Whether a floating part has less height than what it holds.
 *
 * React Aria caps a part's height by the room the window leaves it. A part that scrolls has
 * to clip, and clipping cuts off the soft shadows of the surfaces inside it, which a part
 * with room must keep. So the part is marked `data-short` only while it is, and its
 * stylesheet scrolls it then.
 */
import { useEffect, type RefObject } from 'react';

export function Short({ part }: { part: RefObject<HTMLElement | null> }): null {
  /* Not a layout effect. This is inside the part, and a child's layout effects run before
     React fills its parent's ref, so there would be nothing to measure. */
  useEffect(() => {
    const node = part.current;
    if (!node || typeof ResizeObserver === 'undefined') return undefined;
    /* Only at its cap: a popover's arrow stands outside it, and counts as overflow in a part
       that has all the room it wants. */
    const read = (): void => {
      const capped = node.offsetHeight >= Number.parseFloat(getComputedStyle(node).maxHeight) - 1;
      node.toggleAttribute('data-short', capped && node.scrollHeight > node.clientHeight + 1);
    };
    const watch = new ResizeObserver(read);
    watch.observe(node);
    for (const child of node.children) watch.observe(child);
    return () => { watch.disconnect(); };
  }, [part]);
  return null;
}
