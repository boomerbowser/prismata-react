'use client';
/* Demo: NotificationCentre with read state. */
import { useState } from 'react';
import { NotificationCentre } from '@prismata/react/blocks';

const initial = [
  { id: 'n1', group: 'Today', unread: true, status: 'info' as const, title: 'Grace mentioned you', timestamp: '9:12', dateTime: '2026-11-29T09:12' },
  { id: 'n2', group: 'Today', unread: true, status: 'success' as const, title: 'Export finished', timestamp: '8:40', dateTime: '2026-11-29T08:40' },
  { id: 'n3', group: 'Earlier', unread: false, status: 'attention' as const, title: 'Card expires soon', timestamp: 'Monday', dateTime: '2026-11-24T10:00' },
];

export default function Notifications() {
  const [items, setItems] = useState(initial);
  const mark = (ids: readonly string[], unread: boolean) => setItems(items.map((n) => (ids.includes(n.id) ? { ...n, unread } : n)));
  return (
    <NotificationCentre
      notifications={items}
      onMarkRead={(ids) => mark(ids, false)}
      onMarkUnread={(ids) => mark(ids, true)}
      onDismiss={(id) => setItems(items.filter((n) => n.id !== id))}
    />
  );
}
