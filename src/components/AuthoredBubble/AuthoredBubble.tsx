'use client';

/* AuthoredBubble: a reading surface with one intentionally tightened corner.
 *
 * The silhouette is Prismata's identity and carries through from the approved
 * baseline: three content-radius corners and one cut to 6px, on the side the
 * message came from. It shows, without reading, which way a message went. The
 * catalogue also says "author and time are text, not implied by side alone".
 * A silhouette is a shortcut for people who can see it, and the words are for
 * everybody, so `author` is required.
 *
 * The cut is written with logical radius properties, not mirrored in a
 * `[dir=rtl]` rule. `border-start-start-radius` is the top-left corner in a
 * left-to-right locale and the top-right in a right-to-left one, which is the
 * mirroring the catalogue asks for, expressed once instead of twice.
 *
 * `grouped` drops the cut. In a run of messages from the same author the cut
 * marks where the run starts. Repeated on every bubble, it would stop marking
 * anything.
 */
import { forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence } from 'motion/react';
import { Glyph } from '../../icons/Glyph.js';
import { usePresenceMotion } from '../../motion/ListPresence.js';
import { useMotion } from '../../motion/useMotion.js';
import { mergeRefs } from '../../utils/mergeRefs.js';
import { cx } from '../../styles/cx.js';
import styles from './AuthoredBubble.module.scss';

/** Delivery state. `pending` and `failed` are said in words, never in opacity. */
export type BubbleDelivery = 'sent' | 'pending' | 'failed';

export interface AuthoredBubbleProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  /** Who wrote it. Required: the side of the thread is not an accessible name. */
  author: ReactNode;
  /** When. Pass a `time` element if the machine-readable form matters. */
  time?: ReactNode;
  /** The reader's own message. Takes the content-own pair and the other corner. */
  own?: boolean;
  /** Not the first in a run from the same author. The one before it is cut at the foot too, so the run reads as one. */
  grouped?: boolean;
  delivery?: BubbleDelivery;
  /** What `pending` and `failed` say. Shown, not just announced. */
  deliveryLabel?: ReactNode;
  /** Play `message-in` on arrival. Off for virtualised history. */
  arriving?: boolean;
}

export const AuthoredBubble = forwardRef<HTMLElement, AuthoredBubbleProps>(function AuthoredBubble(
  { children, author, time, own = false, grouped = false, delivery = 'sent',
    deliveryLabel, arriving = false, className, ...props },
  ref,
) {
  const [scope, play] = useMotion({ once: true });
  const settled = useRef(false);

  useEffect(() => {
    /* Prismata's own note on the recipe: "Only on a new message; do not replay on
       virtualised history or steal scroll". The caller says which this is,
       because only the caller knows. */
    if (settled.current) return;
    settled.current = true;
    if (arriving) void play('message-in');
  }, [arriving, play]);

  return (
    <article
      {...props}
      ref={mergeRefs(ref, scope)}
      data-own={own ? '' : undefined}
      data-grouped={grouped ? '' : undefined}
      data-delivery={delivery}
      className={cx(styles['message'], className)}
    >
      <div className={cx(styles['bubble'], 'pr-bubble', own ? cx(styles['own'], 'own') : undefined)}>
      <p className={styles['meta']}>
        <span className={styles['author']}>{author}</span>
        {time === undefined ? null : <span className={styles['time']}>{time}</span>}
      </p>
      <div className={styles['body']}>{children}</div>
      </div>
      <AnimatePresence initial={false}>
        {delivery === 'sent' || deliveryLabel === undefined ? null : (
          <Delivery key="delivery" delivery={delivery}>{deliveryLabel}</Delivery>
        )}
      </AnimatePresence>
    </article>
  );
});

/* How the message is getting on, under it. The row opens its room as it comes and gives
   it back as it goes (growth pattern E). */
function Delivery({ delivery, children }: { delivery: BubbleDelivery; children: ReactNode }): React.JSX.Element {
  const scope = usePresenceMotion('list-in', 'list-out', { room: true });
  return (
    /* A failure is an event, so it is announced when it arrives instead of
       sitting silently under the message. */
    <p
      ref={scope as never}
      role={delivery === 'failed' ? 'status' : undefined}
      aria-busy={delivery === 'pending' ? true : undefined}
      className={styles['delivery']}
    >
      {delivery === 'pending' ? <span aria-hidden="true" className={cx('pr-loading-ring', styles['ring'])} /> : <Glyph name="alert" size={14} />}
      <span>{children}</span>
    </p>
  );
}
