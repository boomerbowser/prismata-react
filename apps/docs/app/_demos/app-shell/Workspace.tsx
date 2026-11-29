'use client';
/* Demo: App shell, with a header, a collapsible sidebar and destinations. */
import { useState } from 'react';
import { AppBar, AppShell, Button, Card, NavLink, Stack, Text } from '@prismata/react';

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
              {collapsed ? 'Show sections' : 'Hide sections'}
            </Button>
          )}
        />
      )}
      sidebar={(
        <Stack gap="2xs">
          <NavLink href="#overview" isCurrent>Overview</NavLink>
          <NavLink href="#reports">Reports</NavLink>
          <NavLink href="#settings">Settings</NavLink>
        </Stack>
      )}
      isCollapsed={collapsed}
      destinations={(
        <>
          <Button variant="quiet">Home</Button>
          <Button variant="quiet">Search</Button>
          <Button variant="quiet">Inbox</Button>
        </>
      )}
    >
      <Card aria-label="This week">
        <Text>Three reports are ready to review.</Text>
      </Card>
    </AppShell>
  );
}
