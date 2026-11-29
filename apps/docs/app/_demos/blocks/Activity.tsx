'use client';
/* Demo: ActivityFeed. */
import { ActivityFeed } from '@prismata/react/blocks';

export default function Activity() {
  return (
    <ActivityFeed
      title="Recent activity"
      events={[
        { id: '1', actor: 'Grace', action: 'published the Q3 report', dateTime: '2026-11-29T09:12', timestamp: '9:12' },
        { id: '2', actor: 'Alan', action: 'commented on the pricing page', dateTime: '2026-11-28T17:40', timestamp: 'Yesterday' },
        { id: '3', actor: 'Ada', action: 'invited two people to Design systems', dateTime: '2026-11-27T11:05', timestamp: 'Wednesday' },
      ]}
    />
  );
}
