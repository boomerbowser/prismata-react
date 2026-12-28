import { forwardRef } from 'react';
import { cx } from '../../styles/cx.js';
import { Glyph } from '../../icons/Glyph.js';
import { prismataStateProps, type PrismataStateFamily } from '../../theme/state.js';
import styles from './ChoiceBox.module.scss';

/* The box of a checkbox or a radio, drawn once and worn by every control that
 * holds one: Checkbox, Radio and the row checkbox of DataTable.
 *
 * Core draws the box as `.pr-choice` (the Resin shell, 26px, radius 9) with the
 * dipped Haze well 3px inside it, and tints that well when `aria-checked` is
 * true or mixed. What stays here is the mark over the tint, in on-primary-soft:
 * a check, a dash or a dot. The box is decoration, so it is hidden from
 * assistive technology and the input React Aria renders is what is announced;
 * `aria-checked` here is the hook core's selectors read. Being invalid is the well's, so it
 * has a name of its own (`ChoiceBox.module.scss`). */
export interface ChoiceBoxProps {
  kind: 'checkbox' | 'radio';
  isSelected?: boolean;
  isIndeterminate?: boolean;
  isInvalid?: boolean;
  /** The state a page asks for on purpose (a specimen). Real states come from the DOM. */
  state?: PrismataStateFamily | undefined;
  className?: string | undefined;
}

export const ChoiceBox = forwardRef<HTMLSpanElement, ChoiceBoxProps>(function ChoiceBox(
  { kind, isSelected = false, isIndeterminate = false, isInvalid = false, state, className },
  ref,
) {
  const checked = isIndeterminate ? 'mixed' : isSelected ? 'true' : 'false';
  return (
    <span
      ref={ref}
      aria-hidden="true"
      aria-checked={checked}
      {...(isInvalid ? { 'data-invalid': true } : {})}
      {...prismataStateProps(state)}
      className={cx('pr-choice', kind === 'radio' ? 'radio' : undefined, styles['box'], className)}
    >
      {kind === 'radio'
        ? (isSelected ? <span className={styles['dot']} /> : null)
        : isIndeterminate
          ? <span className={styles['dash']} />
          : isSelected ? <span className={styles['check']}><Glyph name="check" /></span> : null}
    </span>
  );
});
