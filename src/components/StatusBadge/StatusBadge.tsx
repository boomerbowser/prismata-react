'use client';

/* StatusBadge. A semantic symbol in a circular well, followed by a visible word.
 *
 * The catalogue sets three rules for this component:
 *
 *   - The word carries the meaning. Symbol and colour are reinforcement, never
 *     the only signal. So the label is required, and the symbol is
 *     `aria-hidden`. A screen reader that read both would say "exclamation
 *     mark, Action blocked".
 *   - Never a coloured perimeter stroke. A status ring around a pill is the
 *     shape Prismata uses for focus, and a danger-coloured one reads as a control
 *     in an error state rather than a fact being reported.
 *   - Success uses a check mark, which is the one legitimate use of that glyph
 *     in Prismata: information display. A check mark never means "selected".
 *     Selection is label weight alone.
 *
 * `neutral` is the fifth state and has no tested ink pair, because it is the
 * absence of a status rather than one more of them. It takes the surface pair
 * every unremarkable thing takes, and shows no symbol: a glyph would imply a
 * meaning the state does not have.
 *
 * Motion plays on a change of status, never on mount. Prismata's rule is that
 * nothing moves at rest and motion is only ever something a person started. A
 * badge that animated as the page loaded would be ambient movement, which was
 * withdrawn from 2.0 deliberately.
 */
import { forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { STATUS_RECIPE, type FeedbackStatus } from '../../feedback/status.js';
import { StatusGlyph } from '../../feedback/StatusGlyph.js';
import { Glyph } from '../../icons/Glyph.js';
import { useMotion } from '../../motion/useMotion.js';
import { mergeRefs } from '../../utils/mergeRefs.js';
import { cx } from '../../styles/cx.js';
import styles from './StatusBadge.module.scss';

/** The five states the catalogue lists. */
export type StatusBadgeStatus = FeedbackStatus | 'neutral';

export interface StatusBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Which status applies. */
  status: StatusBadgeStatus;
  /** The word. Required, because the word is what carries the meaning. */
  children: ReactNode;
}

export const StatusBadge = forwardRef<HTMLSpanElement, StatusBadgeProps>(function StatusBadge(
  { status, children, className, ...props },
  ref,
) {
  const [scope, play] = useMotion();
  const previous = useRef<StatusBadgeStatus>(status);

  useEffect(() => {
    const changed = previous.current !== status;
    previous.current = status;
    if (!changed) return;
    const recipe = status === 'neutral' ? undefined : STATUS_RECIPE[status];
    if (recipe) play(recipe);
  }, [status, play]);

  return (
    <span
      {...props}
      ref={mergeRefs(ref, scope)}
      data-status={status}
      className={cx('pr-frost-haze', styles['statusBadge'], className)}
    >
      <span aria-hidden="true" className={styles['well']}>
        {status === 'neutral' ? <Glyph name="minus" size={18} /> : <StatusGlyph status={status} size={18} />}
      </span>
      {children}
    </span>
  );
});
