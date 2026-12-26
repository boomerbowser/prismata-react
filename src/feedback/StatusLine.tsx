/* A status written on the page itself: the signal's symbol in its well, then the words in
 * the signal's ink (build.js sigDot). A `StatusBadge` is the same status in a frame of its
 * own; this is for a status that belongs to the line it stands in, such as a price's. */
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../styles/cx.js';
import { StatusGlyph } from './StatusGlyph.js';
import type { FeedbackStatus } from './status.js';
import styles from './StatusLine.module.scss';

export interface StatusLineProps extends HTMLAttributes<HTMLSpanElement> {
  /** Left out for a plain state that is neither good nor bad: words in the quiet ink. */
  status?: FeedbackStatus | undefined;
  /** Something is still being worked out: a ring in the well's place. */
  isPending?: boolean;
  children?: ReactNode;
}

export const StatusLine = forwardRef<HTMLSpanElement, StatusLineProps>(function StatusLine(
  { status, isPending = false, children, className, ...props }, ref,
) {
  return (
    <span {...props} ref={ref} data-status={isPending ? undefined : status} {...(isPending ? { 'aria-busy': true } : {})} className={cx(styles['line'], className)}>
      {isPending ? <span aria-hidden="true" className="pr-loading-ring" />
        : status ? <span aria-hidden="true" className={styles['well']}><StatusGlyph status={status} size={12} /></span> : null}
      <span>{children}</span>
    </span>
  );
});
