'use client';

/* DragHandle.
 *
 * Click-and-drag by pointer and by keyboard. The catalogue makes the keyboard a
 * requirement: "Enter lifts, arrows move, Enter drops, Escape cancels. Every
 * state is announced."
 *
 * React Aria's `useDrag` supplies that. Its keyboard path is the same state
 * machine as the pointer path, with the same announcements, driven from a
 * different input. That is why this component uses it: a hand-rolled drag
 * usually lacks the keyboard path, because the pointer version looks finished.
 *
 * Prismata owns the lift and the settle: elevation while carried, and the
 * `drag-pickup` and `drag-settle` recipes at each end of the gesture. Both are
 * bound to the drag state and not to pointer events, so the keyboard path
 * animates exactly as the pointer one does.
 *
 * The item is a Haze row with the grip at its start (build.js dragHandleCell), so it goes
 * inside a frame. While it is carried it is opaque, with the float shadow. A row another
 * item is held over is raised to receive it: the product says which with `isDropTarget`.
 *
 * The product owns what may be dragged where, and what a drop means. This
 * component moves nothing on its own. It reports.
 */
import { forwardRef, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { useDrag } from 'react-aria';
import { useMotion } from '../../motion/useMotion.js';
import { Glyph } from '../../icons/Glyph.js';
import { cx } from '../../styles/cx.js';
import { mergeRefs } from '../../utils/mergeRefs.js';
import styles from './DragHandle.module.scss';

export interface DragHandleProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * What is being carried, as drag items. A plain-text description is the
   * minimum, because a drag that carries nothing readable cannot be dropped
   * anywhere outside the application that started it.
   */
  getItems: () => { [type: string]: string }[];
  /** Accessible name for the grip: what it moves. */
  handleLabel?: string;
  isDisabled?: boolean;
  /** Something is being carried over this item, and it can be dropped here. */
  isDropTarget?: boolean;
  onDragStart?: () => void;
  onDragEnd?: () => void;
  children?: ReactNode;
}

export const DragHandle = forwardRef<HTMLDivElement, DragHandleProps>(function DragHandle(
  { getItems, handleLabel = 'Drag to reorder', isDisabled = false, isDropTarget = false, onDragStart, onDragEnd, className, children, ...props },
  ref,
) {
  const [scope, play] = useMotion();
  const lifted = useRef(false);

  const { dragProps, dragButtonProps, isDragging } = useDrag({
    getItems,
    onDragStart: () => {
      lifted.current = true;
      play('drag-pickup');
      onDragStart?.();
    },
    onDragEnd: () => {
      lifted.current = false;
      play('drag-settle');
      onDragEnd?.();
    },
  });

  return (
    <div
      {...props}
      {...(isDisabled ? {} : dragProps)}
      ref={mergeRefs(scope as never, ref)}
      data-pr-state={isDragging ? 'dragging' : isDropTarget ? 'drop-target' : 'at-rest'}
      className={cx(isDropTarget ? 'pr-haze raised' : 'pr-haze', styles['draggable'], isDragging ? styles['dragging'] : undefined, className)}
    >
      {/* A button, not a decorated div. React Aria's drag button carries the
          keyboard state machine, and a screen reader needs something it can
          activate to start one. */}
      <button
        {...dragButtonProps}
        type="button"
        disabled={isDisabled}
        aria-label={handleLabel}
        data-pr-state={isDragging ? 'dragging' : 'at-rest'}
        /* Prismata's lift keys on this. */
        data-dragging={isDragging || undefined}
        /* Prismata's drag handle: a bare control with the grab cursor. The grip is
           core's icon (IC-1), which took the place of the recipe's dot grid. */
        className={cx(styles['handle'], 'pr-bare', 'pr-drag-handle')}
      >
        <Glyph name="grip" size={30} />
      </button>
      {children}
    </div>
  );
});
