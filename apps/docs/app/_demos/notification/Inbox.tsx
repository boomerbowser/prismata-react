'use client';
/* Demo: Notifications, unread and read. */
import { Button, List, Notification } from '@prismata/react';

export default function Inbox() {
  return (
    <List aria-label="Notifications">
      <Notification status="info" title="Grace mentioned you" unread dateTime="2026-11-29T09:12" timestamp="9:12"
        actions={<Button variant="quiet">Reply</Button>}>
        “Can you check the Q3 figures?”
      </Notification>
      <Notification status="success" title="Export finished" dateTime="2026-11-28T17:40" timestamp="Yesterday">
        Your CSV is ready to download.
      </Notification>
    </List>
  );
}
