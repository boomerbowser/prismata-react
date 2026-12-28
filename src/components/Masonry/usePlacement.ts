'use client';

/* Which column each masonry tile is in, and how far down it.
 *
 * Meridian, 28 December 2026 (core's `sizing.placement`, `shortest-column`): a tile goes to
 * the column that is shortest so far. It changes column only when the number of columns
 * changes, and then it slides there with `reorder`. So a tile keeps its column when its
 * neighbours come, go or grow, and only moves up or down in it.
 *
 * The stylesheet does the rest: every tile is in one grid row, in its column, pushed down
 * by a margin. Widths, padding, writing direction and the wall's height are the browser's.
 */
import { useCallback, useRef } from 'react';

export interface Placement {
  /** Puts every tile in its place. True when the number of columns has changed since. */
  place: (wall: HTMLElement) => boolean;
}

export function usePlacement(): Placement {
  const kept = useRef(new WeakMap<Element, number>());
  const last = useRef(0);

  const place = useCallback((wall: HTMLElement): boolean => {
    const style = getComputedStyle(wall);
    const columns = Math.max(1, Math.round(Number(style.getPropertyValue('--_columns'))) || 1);
    const recounted = last.current !== 0 && last.current !== columns;
    if (last.current !== columns) kept.current = new WeakMap();
    last.current = columns;
    wall.setAttribute('data-placed', '');

    const gap = Number.parseFloat(style.columnGap) || 0;
    const tiles = (Array.from(wall.children) as HTMLElement[])
      .filter((tile) => getComputedStyle(tile).display !== 'none')
      .map((tile) => ({ tile, height: tile.offsetHeight + gap }));

    /* The tiles that have a column count first, so a new one joins the column that is
       shortest with all of them in it, wherever it comes in the order. */
    const total = Array.from({ length: columns }, () => 0);
    for (const { tile, height } of tiles) {
      const column = kept.current.get(tile);
      if (column !== undefined) total[column]! += height;
    }
    for (const { tile, height } of tiles) {
      if (kept.current.has(tile)) continue;
      const column = total.indexOf(Math.min(...total));
      kept.current.set(tile, column);
      total[column]! += height;
    }

    const down = Array.from({ length: columns }, () => 0);
    for (const { tile, height } of tiles) {
      const column = kept.current.get(tile)!;
      tile.style.setProperty('--_column', String(column + 1));
      tile.style.setProperty('--_down', `${down[column]!}px`);
      down[column]! += height;
    }
    return recounted;
  }, []);

  return { place };
}
