'use client';

/* The shell of a React Aria field.
 *
 * It carries the validity React Aria resolved, which can differ from the one
 * the caller declared. They differ when the field is wrong for a reason the
 * caller does not know about, such as a server's rejection distributed by
 * `Form` or a native constraint the browser checked. Prismata's validation
 * motion has to play in those cases too: a field that failed on the server
 * must look exactly like one that failed locally, because to the person
 * filling in the form they are the same thing.
 *
 * React Aria hands that resolved value to a render function, which is why the
 * shell is a component and not a `<div>` written inline.
 */
import type { ReactNode, Ref } from 'react';
import { Button, Group } from 'react-aria-components';
import { cx } from '../../styles/cx.js';
import { useFieldMotion, useInvalidMotion } from './useInvalidMotion.js';
import { prismataStateProps, type PrismataStateFamily } from '../../theme/state.js';
import { useHoverBend } from '../../theme/useHoverBend.js';

export interface FieldShellProps {
  isInvalid: boolean;
  /** Mark focus as well as validity. On for a shell holding a single control. */
  playsFocus?: boolean;
  className?: string | undefined;
  /** Draws a state family on purpose, where no DOM state says it (R4-2). */
  state?: PrismataStateFamily | undefined;
  /** The shell takes the convex face under the pointer. On where the baseline draws it. */
  bends?: boolean | undefined;
  /** Core draws the loading ring where the leading glyph stands (`[aria-busy]`). */
  isBusy?: boolean | undefined;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function FieldShell({
  isInvalid, playsFocus = true, className, state, bends = false, children,
}: FieldShellProps): React.JSX.Element {
  const [scope, play] = useFieldMotion(isInvalid);
  const { bend, bendProps } = useHoverBend({ isDisabled: !bends });
  return (
    <div
      ref={scope as never}
      className={cx(className)}
      {...prismataStateProps(state ?? bend)}
      {...(isInvalid ? { 'data-invalid': true, 'data-prismata-signal': 'danger' } : {})}
      {...bendProps}
      /* React's onFocus is focusin, so it arrives here from the control inside.
         One handler on the shell rather than one on every control that might
         live in it. */
      onFocus={(event) => { bendProps.onFocus?.(event); if (playsFocus) void play('field-focus'); }}
    >
      {children}
    </div>
  );
}

/**
 * The same, as React Aria's `Group`, for a field made of several controls: a
 * date field's segments, a number field's stepper, a combobox's input and its
 * button. `Group` gives the collection one focus ring and one name, and this
 * gives it the validity React Aria resolved.
 */
export interface FieldGroupShellProps extends FieldShellProps {
  /** A signal of the field's own that is not a fault: a code that was taken. */
  signal?: 'success' | undefined;
}

export function FieldGroupShell({
  isInvalid, playsFocus = true, className, state, bends = false, isBusy, signal, children,
}: FieldGroupShellProps): React.JSX.Element {
  const [scope, play] = useFieldMotion(isInvalid);
  const { bend, bendProps } = useHoverBend({ isDisabled: !bends });
  return (
    <Group
      ref={scope as never}
      className={cx(className)}
      {...prismataStateProps(state ?? bend)}
      {...bendProps}
      {...(isBusy ? { 'aria-busy': true } : {})}
      {...(isInvalid ? { 'data-invalid': true, 'data-prismata-signal': 'danger' } : signal ? { 'data-prismata-signal': signal } : {})}
      onFocus={(event) => { bendProps.onFocus?.(event); if (playsFocus) void play('field-focus'); }}
    >
      {children}
    </Group>
  );
}

/**
 * The same again, for a select's trigger. Core draws a field as a shell with a
 * well inside it, and its well rule reaches native inputs only, so the trigger
 * is the well: a button inside the shell that `trigger` in `_field.scss` gives
 * the well's own shape. The shell takes the focus ring and the validity motion;
 * the button marks its own press.
 */
export interface FieldButtonShellProps {
  isInvalid: boolean;
  /** The shell's classes. */
  className?: string | undefined;
  /** The trigger's classes. */
  triggerClassName?: string | undefined;
  state?: PrismataStateFamily | undefined;
  children: ReactNode;
}

export function FieldButtonShell({
  isInvalid, className, triggerClassName, state, children,
}: FieldButtonShellProps): React.JSX.Element {
  const scope = useInvalidMotion(isInvalid);
  /* Every trigger that wears this is a select's, and the baseline bends them all. */
  const { bend, bendProps } = useHoverBend();
  return (
    <div
      ref={scope as never}
      className={cx(className)}
      {...prismataStateProps(state ?? bend)}
      {...bendProps}
      {...(isInvalid ? { 'data-invalid': true, 'data-prismata-signal': 'danger' } : {})}
    >
      <Button className={cx(triggerClassName)} {...(isInvalid ? { 'data-invalid': true } : {})}>
        {children}
      </Button>
    </div>
  );
}
