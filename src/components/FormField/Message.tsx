'use client';

/* The helper line beneath a field, as the board draws it (R-30): the muted
 * caption for guidance, and for a signal the signal's glyph and ink. An error
 * is `alert` before its words, so it is never colour alone. */
import type { HTMLAttributes, ReactNode } from 'react';
import { FieldError } from 'react-aria-components';
import { cx } from '../../styles/cx.js';
import { Glyph } from '../../icons/Glyph.js';
import styles from './Message.module.scss';

export interface ErrorTextProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
}

/** An error written by the component itself, with its alert glyph. */
export function ErrorText({ children, className, ...props }: ErrorTextProps): React.JSX.Element {
  return (
    <span {...props} className={cx(styles['message'], styles['signal'], className)}>
      <Glyph name="alert" />
      <span>{children}</span>
    </span>
  );
}

/**
 * React Aria's `FieldError` with the same glyph. It renders nothing while the
 * field is valid. Its words are the message passed here, or the ones React Aria
 * collected from a native constraint or a `Form`.
 */
export function ErrorMessage({ children, className }: { children?: ReactNode; className?: string | undefined }): React.JSX.Element {
  return (
    <FieldError className={cx(styles['message'], styles['signal'], className)}>
      {({ validationErrors }) => (
        <>
          <Glyph name="alert" />
          <span>{children ?? validationErrors.join(' ')}</span>
        </>
      )}
    </FieldError>
  );
}
