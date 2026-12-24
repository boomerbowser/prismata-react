'use client';

/* Resizable.
 *
 * Two regions with a grab handle between them. React Aria's `useMove` supplies the
 * interaction. It reports movement from a pointer and from the arrow keys through
 * one interface, so the keyboard path is not a second implementation that can
 * drift.
 *
 * The catalogue's rule "Pointer dragging is never the only route" decides the
 * markup. The handle is a `separator` with `aria-valuenow`, `aria-valuemin` and
 * `aria-valuemax`, so a screen reader announces the size as it changes rather
 * than announcing that something was grabbed. A `div` with a pointer handler
 * would be reachable only by a mouse.
 *
 * The region is a Resin frame, each pane a Haze fill in it, and the handle a small Resin
 * control on the frame between them (build.js resizableCell). `framed={false}` draws the
 * panes and a plain divider, for panes that bring materials of their own, as `SplitView`'s do.
 *
 * The product sets the bounds. Prismata makes reaching one a state the handle
 * shows.
 */
import {
  forwardRef, useRef, useState,
  type HTMLAttributes, type ReactNode,
} from 'react';
import { useMove } from 'react-aria';
import { Glyph } from '../../icons/Glyph.js';
import { cx } from '../../styles/cx.js';
import { useMotion } from '../../motion/useMotion.js';
import styles from './Resizable.module.scss';

export interface ResizableProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** The region that resizes. The second child fills what is left. */
  children: ReactNode;
  /** The region that takes the remaining space. */
  secondary?: ReactNode;
  /** Current size of the first region, in px. Uncontrolled if omitted. */
  size?: number;
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  orientation?: 'horizontal' | 'vertical';
  isDisabled?: boolean;
  /** Draw the Resin frame and the Haze panes. On by default. */
  framed?: boolean;
  /** Called as the size changes. The product owns persistence. */
  onSizeChange?: (size: number) => void;
  /** Accessible name for the handle: what it resizes. */
  'aria-label'?: string;
}

export const Resizable = forwardRef<HTMLDivElement, ResizableProps>(function Resizable(
  {
    children, secondary, size, defaultSize = 280, minSize = 120, maxSize = 720,
    orientation = 'horizontal', isDisabled = false, framed = true, onSizeChange,
    'aria-label': label = 'Resize', className, ...props
  },
  ref,
) {
  const [uncontrolled, setUncontrolled] = useState(defaultSize);
  const current = size ?? uncontrolled;
  /* Movement accumulates against the size at the moment the gesture started,
     not against the latest render. Otherwise a controlled parent that rounds or
     debounces makes the handle drift away from the pointer. */
  const startedAt = useRef(current);

  const clamp = (value: number) => Math.min(maxSize, Math.max(minSize, value));

  const apply = (next: number) => {
    const bounded = clamp(next);
    if (size === undefined) setUncontrolled(bounded);
    onSizeChange?.(bounded);
  };

  /* `resize-settle` plays on the region once a resize ends (the pointer is let
     go, or a key press is done), and only if the size moved: "after measured
     layout size changes". Never on the handle, which the recipe says not to
     animate. */
  const [settle, playSettle] = useMotion();
  const [isDragging, setDragging] = useState(false);
  const sizeAtStart = useRef(current);

  const { moveProps } = useMove({
    onMoveStart: () => { setDragging(true); startedAt.current = current; sizeAtStart.current = current; },
    onMoveEnd: () => { setDragging(false); if (clamp(startedAt.current) !== sizeAtStart.current) void playSettle('resize-settle'); },
    onMove: (event) => {
      /* `deltaX`/`deltaY` are the same numbers for a pointer and for an arrow
         key, so a separate pointer handler and keydown handler cannot
         disagree. */
      const delta = orientation === 'horizontal' ? event.deltaX : event.deltaY;
      startedAt.current += delta;
      apply(startedAt.current);
    },
  });

  const atMin = current <= minSize;
  const atMax = current >= maxSize;

  return (
    <div
      {...props}
      ref={ref}
      className={cx(styles['resizable'], styles[orientation], framed ? 'pr-resin panel' : undefined, framed ? styles['framed'] : undefined, className)}
    >
      <div
        ref={settle as never}
        className={cx(framed ? 'pr-haze' : undefined, styles['region'])}
        style={{ flex: `0 1 ${current}px` }}
      >
        {children}
      </div>
      <div
        {...(isDisabled ? {} : moveProps)}
        role="separator"
        tabIndex={isDisabled ? -1 : 0}
        aria-label={label}
        aria-orientation={orientation === 'horizontal' ? 'vertical' : 'horizontal'}
        aria-valuenow={Math.round(current)}
        aria-valuemin={minSize}
        aria-valuemax={maxSize}
        aria-disabled={isDisabled || undefined}
        data-pr-state={isDisabled ? 'disabled' : isDragging ? 'dragging' : atMin ? 'at-min' : atMax ? 'at-max' : 'idle'}
        className={cx(framed ? 'pr-resin flat' : 'pr-resin divider', styles['handle'])}
      >
        {framed ? <Glyph name="grip" size={24} /> : null}
      </div>
      <div className={cx(framed ? 'pr-haze' : undefined, styles['region'])} style={{ flex: '1 1 0' }}>{secondary}</div>
    </div>
  );
});
