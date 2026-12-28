'use client';
/* Demo: App shell, with a header, a collapsible sidebar and destinations. */
import { useState } from 'react';
import { AppBar, AppShell, Button, Card, NavLink, Stack, Text } from '@prismata/react';

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export default function Workspace() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <AppShell
      header={(
        <AppBar
          title="Workspace"
          titleAs="h1"
          actions={(
            <Button variant="quiet" onPress={() => setCollapsed((was) => !was)}>
              {collapsed ? 'Expand sections' : 'Collapse sections'}
            </Button>
          )}
        />
      )}
      sidebar={(
        <Stack gap="xs">
          <NavLink href="#overview" icon={icon('M3 11l9-8 9 8v9h-6v-6H9v6H3z')} isCurrent>Overview</NavLink>
          <NavLink href="#reports" icon={icon('M4 20V10M10 20V4M16 20v-7M22 20H2')}>Reports</NavLink>
          <NavLink href="#settings" icon={icon('M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4')}>Settings</NavLink>
        </Stack>
      )}
      isCollapsed={collapsed}
      destinations={(
        <>
          <a href="#home" aria-current="page">Home</a>
          <a href="#search">Search</a>
          <a href="#inbox">Inbox</a>
        </>
      )}
    >
      <Card aria-label="This week">
        <Text>Three reports are ready to review.</Text>
      </Card>
    </AppShell>
  );
}
