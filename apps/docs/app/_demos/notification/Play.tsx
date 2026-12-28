'use client';
/* Demo: one notification, for the page's live controls. */
import { List, Notification } from '@prismata/react';

export default function Play() {
  return (
    <List aria-label="Notifications">
      <Notification status="info" title="Export finished" dateTime="2026-11-28T17:40" timestamp="Yesterday">
        Your CSV is ready to download.
      </Notification>
    </List>
  );
}
