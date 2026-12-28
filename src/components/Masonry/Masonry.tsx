'use client';

/* Masonry.
 *
 * Items of unequal height packed into columns without being stretched to match.
 *
 * The catalogue's accessibility note, "a list when the items are a set;
 * otherwise presentational", matters here because the layout order and the
 * reading order differ. Each tile goes to the column that is shortest so far
 * (`usePlacement`), so the next one along is not always beside the last. The tiles
 * stay in the order they were given in the document, and for an ordered set
 * `as="ul"` makes the set explicit, so a screen reader says "list, 12 items" and
 * the positions can be followed.
 *
 * When a tile is added, removed or moved among the others, the rest slide to their new
 * places with core's `reorder` (d154x6). They slide too when the number of columns
 * changes, the one time a tile changes column. Any other change of width or height is
 * followed at once, as everything else on the page is, and so is any change under
 * reduced motion.
 */
import { Component, forwardRef, useCallback, useLayoutEffect, useRef, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../styles/cx.js';
import { spacingValue, type PrismataSpacing } from '../../styles/spacing.js';
import { mergeRefs } from '../../utils/mergeRefs.js';
import { useSlide } from '../../motion/useSlide.js';
import { usePlacement } from './usePlacement.js';
import styles from './Masonry.module.scss';

export interface MasonryProps extends HTMLAttributes<HTMLElement> {
  /** Columns at the widest. Narrows to two and then one at Prismata's breakpoints. */
  columns?: number;
  /** Columns below the `md` breakpoint. Defaults to two. */
  columnsMd?: number;
  /** Gap between items, from Prismata's scale. Defaults to `md`. */
  gap?: PrismataSpacing;
  /** Render as a list when the items are a set. Presentational otherwise. */
  as?: ElementType;
  children?: ReactNode;
}

export const Masonry = forwardRef<HTMLElement, MasonryProps>(function Masonry(
  { columns, columnsMd, gap, as: Element = 'div', className, style, children, ...props },
  ref,
) {
  const layout: CSSProperties = {
    ...(columns !== undefined ? { '--pr-masonry-columns': columns } as CSSProperties : {}),
    ...(columnsMd !== undefined ? { '--pr-masonry-columns-md': columnsMd } as CSSProperties : {}),
    ...(gap !== undefined ? { '--pr-masonry-gap': spacingValue(gap) } as CSSProperties : {}),
    ...style,
  };

  const wall = useRef<HTMLElement | null>(null);
  const slide = useSlide();
  const { place } = usePlacement();
  const settled = useRef<Seen>({ wall: null, tiles: new Map() });
  const watch = useRef<ResizeObserver | null>(null);

  const moved = useCallback(({ wall: at, tiles: before }: Seen) => {
    if (!at) return;
    place(at);
    for (const tile of at.children) watch.current?.observe(tile);
    const { tiles: now } = settled.current = places(at);
    for (const [tile, from] of before) {
      const to = now.get(tile);
      if (to) slide(tile, from.x - to.x, from.y - to.y);
    }
  }, [place, slide]);

  /* The tiles are watched and not the wall. A wall changes height with its tiles, and
     watching both would tell of each change twice. A new width reaches the tiles. */
  useLayoutEffect(() => {
    const at = wall.current;
    if (!at) return undefined;
    place(at);
    settled.current = places(at);
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => {
      const before = settled.current;
      if (place(at)) moved(before);
      else settled.current = places(at);
    });
    watch.current = observer;
    for (const tile of at.children) observer.observe(tile);
    return () => { observer.disconnect(); watch.current = null; };
  }, [place, moved]);

  return (
    <Element {...props} ref={mergeRefs(wall, ref)} className={cx(styles['masonry'], className)} style={layout}>
      <Watch read={() => places(wall.current)} onMoved={moved}>{children}</Watch>
    </Element>
  );
});

/* Where each tile's middle is seen, from the wall's own corner, so a wall that has
   itself moved has not moved its tiles. The middle, because a settling tile is turned a
   little and only its middle stays put. */
interface Seen { wall: HTMLElement | null; tiles: Map<HTMLElement, { x: number; y: number }> }
function places(wall: HTMLElement | null): Seen {
  const found: Seen['tiles'] = new Map();
  if (!wall) return { wall, tiles: found };
  const corner = wall.getBoundingClientRect();
  for (const tile of wall.children) {
    const box = tile.getBoundingClientRect();
    found.set(tile as HTMLElement, { x: box.left + box.width / 2 - corner.left, y: box.top + box.height / 2 - corner.top });
  }
  return { wall, tiles: found };
}

/* Reads the wall in the moment before React changes it, which only a class can do. A
   tile already on its way is read where it is seen, so it turns instead of jumping. The
   wall is kept with what was read: its ref is empty again while its children are told. */
class Watch extends Component<{ read: () => Seen; onMoved: (before: Seen) => void; children?: ReactNode }> {
  override getSnapshotBeforeUpdate(): Seen { return this.props.read(); }
  override componentDidUpdate(_props: unknown, _state: unknown, before: Seen): void { this.props.onMoved(before); }
  override render(): ReactNode { return this.props.children; }
}
