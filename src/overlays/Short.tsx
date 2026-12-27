'use client';

/* Whether a floating part has less height than what it holds.
 *
 * React Aria caps a part's height by the room the window leaves it. A part that scrolls has
 * to clip, and clipping cuts off the soft shadows of the surfaces inside it, which a part
 * with room must keep. So the part is marked `data-short` only while it is, and its
 * stylesheet scrolls it then.
 */
import { useLayoutEffect, type RefObject } from 'react';

export function Short({ part }: { part: RefObject<HTMLElement | null> }): null {
  useLayoutEffect(() => {
    const node = part.current;
    if (!node || typeof ResizeObserver === 'undefined') return undefined;
    const read = (): void => { node.toggleAttribute('data-short', node.scrollHeight > node.clientHeight + 1); };
    const watch = new ResizeObserver(read);
    watch.observe(node);
    for (const child of node.children) watch.observe(child);
    return () => { watch.disconnect(); };
  }, [part]);
  return null;
}
