'use client';

/* Core's drawn scrollbar around a region that is already its own scroller.
 *
 * Core 5's `.pr-scroll-area` draws the baseline's bar as two real elements (a
 * 6pt track 8pt in from the edge, a round thumb) because no browser's own bar
 * can be drawn that way. `@prismata/core/core/scroll-area` sizes the thumb and
 * marks the region `data-scroll-area` (`at-start`, `scrolling`, `at-end`,
 * `none`). This wraps one scroller, such as a menu's list or a palette's
 * results, in that markup. The scroller takes `viewportProps`, which carry
 * core's `.pr-scroll-area-viewport`; the wrapper bounds it with `maxBlockSize`.
 *
 * It needs no layout of its own: the wrapper is a block that takes the width of
 * its parent, and the viewport fills it. Without script, core leaves the bar
 * hidden and the viewport keeps a native one in the same inks.
 */
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import scrollArea from '@prismata/core/core/scroll-area';
import { cx } from '../../styles/cx.js';

export interface DrawnScrollProps {
  /** The scroller. Spread `viewportProps` onto it and keep its other props. */
  children: (viewportProps: { className: string }) => ReactNode;
  /** The most the region grows before it scrolls, such as `60vh`. */
  maxBlockSize?: CSSProperties['maxBlockSize'];
  className?: string;
}

export function DrawnScroll({ children, maxBlockSize, className }: DrawnScrollProps): React.JSX.Element {
  const region = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = region.current;
    return element ? scrollArea.attach(element) : undefined;
  }, []);
  return (
    <div ref={region} className={cx('pr-scroll-area', className)} {...(maxBlockSize === undefined ? {} : { style: { maxBlockSize } })}>
      {children({ className: 'pr-scroll-area-viewport' })}
      <div className="pr-scroll-area-track" aria-hidden="true"><div className="pr-scroll-area-thumb" /></div>
    </div>
  );
}
