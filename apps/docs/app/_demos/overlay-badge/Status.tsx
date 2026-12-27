'use client';
/* Demo: Overlay badge on an avatar. */
import { Avatar, Group, OverlayBadge } from '@prismata/react';

export default function Status() {
  return (
    <div className="pr-resin panel" style={{ padding: 24 }}>
      <Group gap="lg">
        <OverlayBadge badge="3" label="3 unread"><Avatar name="Ada Lovelace" size="lg" /></OverlayBadge>
        <OverlayBadge badge="Away" label="Away" placement="bottom-end"><Avatar name="Alan Turing" size="lg" /></OverlayBadge>
      </Group>
    </div>
  );
}
