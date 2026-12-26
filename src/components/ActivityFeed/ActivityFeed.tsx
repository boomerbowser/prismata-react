'use client';

/* ActivityFeed: what happened, who did it, and when, newest first.
 *
 * "Live updates are announced politely and never steal focus." States:
 * `at-rest`, `loading`, `empty`, `live`.
 *
 * A feed that updates while it is read has two ways to go wrong, and the clause
 * names both. It can say nothing, so a reader who cannot see the list grow never
 * learns an event arrived; or it can take them to the event, which moves them
 * out of whatever they were reading every time somebody else acts. So:
 *
 *   - New events are said, politely, and counted. "2 new events" comes from the
 *     events whose ids the feed had not shown before, not from the length of the
 *     list, which also changes when old events page in. The first render says
 *     nothing: the events it shows were already there.
 *   - Focus stays where it is. An arriving event is inserted with `list-in`
 *     and nothing is focused; the reader goes to it when they choose to.
 *
 * `live` is shown as well as said (a word beside the heading while updates are
 * arriving) because a feed that changes by itself should say that it does.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Bones } from '../Skeleton/Bones.js';
import { EmptyState } from '../EmptyState/EmptyState.js';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden.js';
import { ListPresence, PresenceItem } from '../../motion/ListPresence.js';
import { FramePlace } from '../../surfaces/framePlace.js';
import { StatusLine } from '../../feedback/StatusLine.js';
import { cx } from '../../styles/cx.js';
import styles from './ActivityFeed.module.scss';

export interface ActivityEvent {
  id: string;
  /** Who did it. */
  actor: ReactNode;
  /** What they did, as the rest of the sentence: "commented on Quarterly figures". */
  action: ReactNode;
  /** When, for machines: an ISO date and time. */
  dateTime: string;
  /** When, for people: "3 minutes ago". The caller's words, in the reader's language. */
  timestamp: ReactNode;
  /** A face or a mark. Decorative: the actor's name is the name. */
  avatar?: ReactNode;
}

export type ActivityFeedState = 'at-rest' | 'loading' | 'empty';

export interface ActivityFeedProps {
  title: ReactNode;
  headingLevel?: 2 | 3 | 4;
  events: readonly ActivityEvent[];
  state?: ActivityFeedState;
  /** Updates are arriving by themselves. Shown beside the heading. */
  isLive?: boolean;
  liveLabel?: string;
  /** What is said when events arrive. */
  announceNew?: (count: number) => string;
  emptyLabel?: ReactNode;
  /** The "Show earlier" control below the list. */
  footer?: ReactNode;
  className?: string;
}

export function ActivityFeed({
  title, headingLevel = 2, events, state = 'at-rest', isLive = false, liveLabel = 'Live',
  announceNew = (count) => (count === 1 ? '1 new event' : `${String(count)} new events`),
  emptyLabel = 'Nothing has happened here yet', footer, className,
}: ActivityFeedProps): React.JSX.Element {
  const Heading = `h${headingLevel}` as 'h2';
  const headingId = useId();
  const fresh = useArrivals(events);
  const shown = state === 'at-rest' && events.length > 0;

  return (
    <section
      aria-labelledby={headingId}
      aria-busy={state === 'loading' || undefined}
      className={cx('pr-resin panel', styles['feed'], className)}
      data-pr-state={isLive ? 'live' : state}
    >
      <div className={cx(styles['top'])}>
        <Heading id={headingId} className={cx(styles['heading'])}>{title}</Heading>
        {isLive ? <StatusLine status="success">{liveLabel}</StatusLine> : null}
      </div>

      {state === 'loading' ? (
        <div className={cx('pr-haze', styles['waiting'])}>
          <VisuallyHidden role="status">Loading activity</VisuallyHidden>
          <Bones rows={[[16, 0.8], [16, 0.6], [16, 0.7], [16, 0.5]]} />
        </div>
      ) : null}
      {state === 'empty' || (state === 'at-rest' && events.length === 0) ? (
        <FramePlace.Provider value="resin"><EmptyState state="empty" title={emptyLabel} /></FramePlace.Provider>
      ) : null}
      {shown ? (
        <ol className={cx(styles['events'])}>
          <ListPresence>
            {events.map((event) => (
              <PresenceItem key={event.id} leaves={false} {...(fresh.has(event.id) ? { 'data-fresh': '' } : {})} className={cx(styles['event'], 'pr-haze')}>
                {event.avatar ? <span aria-hidden="true" className={cx(styles['avatar'])}>{event.avatar}</span> : null}
                <p className={cx(styles['sentence'])}>
                  <span className={cx(styles['actor'])}>{event.actor}</span>{' '}{event.action}
                </p>
                <time dateTime={event.dateTime} className={cx(styles['time'])}>{event.timestamp}</time>
              </PresenceItem>
            ))}
          </ListPresence>
        </ol>
      ) : null}
      {footer}

      {/* Polite and present from the first frame; nothing here is focused. */}
      <VisuallyHidden role="status">{fresh.size > 0 ? announceNew(fresh.size) : ''}</VisuallyHidden>
    </section>
  );
}

/* How many events arrived in the latest change: ids the feed had not shown
   before. Zero on the first render, and zero when the list only shrinks. */
function useArrivals(events: readonly ActivityEvent[]): ReadonlySet<string> {
  const seen = useRef<Set<string> | null>(null);
  const [arrived, setArrived] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => {
    const ids = events.map((event) => event.id);
    if (seen.current !== null) {
      const fresh = ids.filter((id) => !seen.current!.has(id));
      if (fresh.length > 0) setArrived(new Set(fresh));
    }
    seen.current = new Set([...(seen.current ?? []), ...ids]);
  }, [events]);
  return arrived;
}
