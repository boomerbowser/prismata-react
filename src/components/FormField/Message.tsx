'use client';

/* The helper line beneath a field, as the board draws it (R-30): the muted
 * caption for guidance, and for a signal the signal's glyph and ink. An error
 * is `alert` before its words, so it is never colour alone. */
import { useContext, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence, useIsPresent } from 'motion/react';
import { FieldError, FieldErrorContext } from 'react-aria-components';
import { cx } from '../../styles/cx.js';
import { Glyph } from '../../icons/Glyph.js';
import { usePresenceMotion } from '../../motion/ListPresence.js';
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
 *
 * It opens under the field, which grows taller for it, and closes again when the
 * field is put right (growth pattern D). A field that is wrong as the page loads
 * shows its message without opening it.
 */
export function ErrorMessage({ children, className }: { children?: ReactNode; className?: string | undefined }): React.JSX.Element {
  const validation = useContext(FieldErrorContext);
  return (
    <AnimatePresence initial={false}>
      {validation?.isInvalid ? <OpeningError key="error" {...(className === undefined ? {} : { className })}>{children}</OpeningError> : null}
    </AnimatePresence>
  );
}

function OpeningError({ children, className }: { children?: ReactNode; className?: string }): React.JSX.Element {
  const scope = usePresenceMotion('hint-in', 'hint-out', { room: true });
  const isPresent = useIsPresent();
  /* `FieldError` is empty the moment the field is valid, so the words it had are kept
     for the way out. Nobody is told them again: the line is inert by then. */
  const said = useRef<ReactNode>(null);
  const line = cx(styles['message'], styles['signal'], className);
  return (
    <div ref={scope as never} className={cx(styles['opening'])}>
      {isPresent ? (
        <FieldError className={line}>
          {({ validationErrors }) => {
            said.current = children ?? validationErrors.join(' ');
            return <><Glyph name="alert" /><span>{said.current}</span></>;
          }}
        </FieldError>
      ) : <span className={line}><Glyph name="alert" /><span>{said.current}</span></span>}
    </div>
  );
}
