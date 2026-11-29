'use client';
/* Demo: Badges on hosts, with counts and a dot. */
import { Badge, Button, Group } from '@prismata/react';

export default function Counts() {
  return (
    <Group gap="lg" align="center">
      <Badge count={3} description="3 unread messages"><Button>Inbox</Button></Badge>
      <Badge count={240} max={99} description="240 notifications"><Button>Alerts</Button></Badge>
      <Badge dot description="New activity"><Button>Activity</Button></Badge>
    </Group>
  );
}
