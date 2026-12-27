'use client';
/* Demo: one badge, for the page's live controls. */
import { Badge, Button } from '@prismata/react';

export default function Play() {
  return (
    <Badge count={3} description="3 unread messages">
      <Button>Inbox</Button>
    </Badge>
  );
}
