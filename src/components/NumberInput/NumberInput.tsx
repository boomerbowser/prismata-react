'use client';

/* NumberInput.
 *
 * Built on React Aria's NumberField, because the native element is worse here.
 * `<input type="number">` silently drops values it cannot parse, formats
 * according to the browser instead of the locale, scrolls the value on a mouse
 * wheel over the field, and announces nothing about its bounds. React Aria gives
 * locale-aware parsing through `@internationalized/number` and arrow keys that
 * step, which is what the catalogue requires.
 *
 * React Aria does not give the `spinbutton` role, and that is its decision. It
 * computes the spin-button props and then strips them (`role: null`,
 * `aria-valuenow: null`, `aria-valuemin: null`, `aria-valuemax: null`), with
 * the reason in its own comment: "we can't focus a spin button with VO". The
 * result is an ordinary text input with `inputmode="numeric"` and
 * `aria-roledescription="Number field"`, and the value is read as the input's
 * text. Until R-22 was ruled on 28 September 2026 the catalogue asked for
 * `role=spinbutton`. It now asks for a typable numeric field whose bounds are
 * announced.
 *
 * The steppers are pointer affordances only. Each is short so the pair reaches
 * the field's height together. Making each 44px would make the field 88px tall.
 * This is not a target-size exception, because the arrow keys, the route the
 * catalogue names first, always reach the value.
 *
 * At a bound the stepper is disabled and says so. A control that silently
 * refuses to move cannot be told apart from a broken one.
 */
import { forwardRef, type ReactNode } from 'react';
import {
  NumberField, Label, Input, Button, Text, type NumberFieldProps,
} from 'react-aria-components';
import type { PrismataStateFamily } from '../../theme/state.js';
import { cx } from '../../styles/cx.js';
import { declaredInvalid } from '../FormField/useInvalidMotion.js';
import { FieldGroupShell } from '../FormField/FieldShell.js';
import { ErrorMessage } from '../FormField/Message.js';
import { Glyph } from '../../icons/Glyph.js';
import styles from './NumberInput.module.scss';

export interface NumberInputProps extends Omit<NumberFieldProps, 'className' | 'style' | 'children'> {
  label: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  placeholder?: string;
  className?: string;
  /** Draws a state family on purpose, where no DOM state says it (R4-2). */
  state?: PrismataStateFamily;
  style?: React.CSSProperties;
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  { label, description, errorMessage, placeholder, className, style, state, ...props },
  forwardedRef,
) {

  return (
    <NumberField
      {...props}
      {...declaredInvalid(props.isInvalid, errorMessage)}
      className={cx(styles['field'], className)}
      {...(style ? { style } : {})}
    >
      {({ isInvalid }) => (
      <>
      <Label className={cx(styles['label'])}>{label}</Label>
      {/* The validity React Aria resolved, which can differ from the one the
          caller declared, so a server's rejection moves the field exactly as a
          local rule would. */}
      <FieldGroupShell isInvalid={isInvalid} {...(state ? { state } : {})} className={cx(styles['shell'], 'pr-field-shell block')}>
        <Input
          ref={forwardedRef}
          className={cx(styles['control'])}
          {...(placeholder ? { placeholder } : {})}
        />
        {/* A hairline, then minus and plus side by side: the board's stepper.
            React Aria names the buttons from the field's own label, so a form
            with three number fields does not have several buttons all called
            "Increase". Reaching a bound dims the one that can no longer move. */}
        <div className={cx(styles['steppers'])}>
          <span className={cx(styles['divider'])} aria-hidden="true" />
          <Button slot="decrement" className={cx(styles['stepper'], 'pr-bare')}><Glyph name="minus" /></Button>
          <Button slot="increment" className={cx(styles['stepper'], 'pr-bare')}><Glyph name="plus" /></Button>
        </div>
      </FieldGroupShell>
      {description ? (
        <Text slot="description" className={cx(styles['description'])}>{description}</Text>
      ) : null}
      <ErrorMessage>{errorMessage}</ErrorMessage>
      </>
      )}
    </NumberField>
  );
});
