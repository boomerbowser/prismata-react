'use client';

/* Chip.
 *
 * A compact pill for a value, a filter or a selection. The component has three
 * shapes, and the accessibility differs for each:
 *
 *   - Static: a label. It is not a control, not focusable, and announces
 *     nothing beyond its text. A chip that only displays a value must not be a
 *     tab stop.
 *   - Selectable: `aria-pressed`, which the catalogue names. Not
 *     `aria-selected`, which belongs inside a listbox or a tablist; outside one
 *     it tells a screen reader the chip is part of a collection it is not in.
 *   - Removable: the remove control is a separate named button, because
 *     "remove" and "select" are two different actions on the same object. A chip
 *     that removes itself when pressed cannot also be selected, and one whose
 *     remove is a decorated span cannot be reached by keyboard at all.
 *
 * A chip that is both selectable and removable is a container with two buttons
 * inside it, never a button containing a button. Nesting them is invalid HTML
 * and unusable. A button inside a button is one control to the accessibility
 * tree and to the pointer, so the remove target and the select target fight
 * over every press, and a nested control inside the chip fights the chip for its own height.
 *
 * Every shape wears Prismata's tag, `.pr-tag`, in a frame (R-9, R-10): Resin
 * (`.pr-resin-haze`) when it holds a control, and Frost (`.pr-frost-haze`) when
 * it is only a label, so a static chip never draws Haze on Plastic.
 *
 * Selection is label weight here as everywhere in Prismata. The selected tint is
 * the second signal, never the only one.
 */
import { forwardRef, useState, type ReactNode } from 'react';
import { ToggleButton, Button, type ToggleButtonProps } from 'react-aria-components';
import { useToggleState } from 'react-stately';
import { Glyph } from '../../icons/Glyph.js';
import { cx } from '../../styles/cx.js';
import { prismataStateProps } from '../../theme/state.js';
import { useHoverBend } from '../../theme/useHoverBend.js';
import { useMotion } from '../../motion/useMotion.js';
import { usePlayOnChange, entered } from '../../motion/useChangeMotion.js';
import styles from './Chip.module.scss';

export interface ChipProps extends Omit<ToggleButtonProps, 'className' | 'style' | 'children'> {
  children?: ReactNode;
  /**
   * Makes the chip selectable. Without it the chip is a label: not focusable,
   * and not announced as a control.
   */
  isSelectable?: boolean;
  /** Called when the remove control is pressed. Its presence adds the control. */
  onRemove?: () => void;
  /** What removing does, for the control's name, such as "Remove the London filter". */
  removeLabel?: string;
  /** `pointer` when what holds the chip answers Delete itself: the cross is then drawn for a
   *  pointer and is no control of its own. */
  removal?: 'button' | 'pointer';
  className?: string;
}

export const Chip = forwardRef<HTMLDivElement, ChipProps>(function Chip(
  { children, isSelectable = false, onRemove, removeLabel, removal = 'button', className, ...props },
  ref,
) {
  const { bend, bendProps } = useHoverBend({ isDisabled: !isSelectable || !onRemove || (props.isDisabled ?? false) });
  const remove = onRemove && removal === 'pointer' ? (
    <span aria-hidden="true" className={cx(styles['remove'], 'pr-bare')} onClick={(event) => { event.stopPropagation(); onRemove(); }}>
      <Glyph name="close" size={14} />
    </span>
  ) : onRemove ? (
    /* Its own button with its own name. "Remove" and "select" are two actions
       on one object, and a decorated span is reachable by neither keyboard nor
       screen reader. */
    <Button
      aria-label={removeLabel ?? (typeof children === 'string' ? `Remove ${children}` : 'Remove')}
      onPress={onRemove}
      className={cx(styles['remove'], 'pr-bare')}
    >
      <Glyph name="close" size={14} />
    </Button>
  ) : null;

  if (!isSelectable) {
    /* A label, not a control. Making it focusable would put a tab stop on
       something that does nothing. */
    return (
      <div
        ref={ref}
        className={cx(onRemove ? 'pr-resin-haze' : 'pr-frost-haze', 'pr-tag', styles['chip'], onRemove ? styles['removable'] : undefined, className)}
      >
        <span>{children}</span>
        {remove}
      </div>
    );
  }

  if (!onRemove) {
    return (
      <MovingToggle {...props} bends className={cx('pr-resin-haze pr-tag', styles['chip'], styles['pressable'], className)}>
        <span>{children}</span>
      </MovingToggle>
    );
  }

  /* Both: two sibling controls in one pill. A button inside a button is one
     control to the accessibility tree and to the pointer, and the two targets
     would fight over every press. */
  return (
    <div
      ref={ref}
      className={cx('pr-resin-haze pr-tag', styles['chip'], styles['removable'], className)}
      {...(props.isSelected ? { 'data-selected': true } : prismataStateProps(bend))}
      {...bendProps}
    >
      <MovingToggle {...props} className={cx(styles['chipLabel'], styles['pressable'], 'pr-bare')}>
        {children}
      </MovingToggle>
      {remove}
    </div>
  );
});

/* The selectable half of a chip. It plays two recipes on one element: `press`
   as it is pressed, and `selection` when that press, or a value set from
   outside, makes it selected. The state is React Stately's toggle, held here
   instead of inside React Aria's button so the chip animates on the value it
   actually has. Controlled and uncontrolled values both pass through it. */
function MovingToggle({ children, className, bends = false, ...props }: Omit<ToggleButtonProps, 'className' | 'children'> & {
  className?: string | undefined;
  /** The chip itself takes the convex face. In a removable one the pill around it does. */
  bends?: boolean;
  children?: ReactNode;
}): React.JSX.Element {
  const state = useToggleState(props);
  const [scope, play] = useMotion();
  usePlayOnChange(state.isSelected, entered('selection'), play);
  const [over, setOver] = useState(false);
  return (
    <ToggleButton
      {...props}
      {...prismataStateProps(bends && over && !state.isSelected ? 'convex' : undefined)}
      onHoverChange={(is) => { setOver(is); props.onHoverChange?.(is); }}
      ref={scope as never}
      isSelected={state.isSelected}
      onChange={state.setSelected}
      onPressStart={(event) => { void play('press'); props.onPressStart?.(event); }}
      {...(className === undefined ? {} : { className })}
    >
      {children}
    </ToggleButton>
  );
}
