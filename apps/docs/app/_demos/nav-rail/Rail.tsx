'use client';
/* Demo: Navigation rail, expanded and collapsible. */
import { useState } from 'react';
import { Button, NavRail, Stack } from '@prismata/react';

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
);
const home = icon('M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z');
const inbox = icon('M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5');
const chart = icon('M4 20V10M10 20V4M16 20v-7M22 20H2');
const gear = icon('M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3');

export default function Rail() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <Stack gap="sm" align="start">
      <Button variant="quiet" onPress={() => setCollapsed((was) => !was)}>{collapsed ? 'Expand' : 'Collapse'}</Button>
      <NavRail
        aria-label="Workspace"
        currentId="inbox"
        isCollapsed={collapsed}
        items={[
          { id: 'home', label: 'Home', href: '#home', icon: home },
          { id: 'inbox', label: 'Inbox', href: '#inbox', icon: inbox, badge: '4' },
          { id: 'reports', label: 'Reports', href: '#reports', icon: chart },
          { id: 'settings', label: 'Settings', href: '#settings', icon: gear },
        ]}
      />
    </Stack>
  );
}
