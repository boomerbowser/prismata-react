'use client';
/* Demo: Navigation menu with rich panels. */
import { Anchor, NavigationMenu, Stack } from '@prismata/react';

export default function Site() {
  return (
    <NavigationMenu
      aria-label="Site"
      sections={[
        { id: 'product', label: 'Product', children: (
          <Stack gap="sm">
            <Anchor href="#overview">Overview</Anchor>
            <Anchor href="#materials">Materials</Anchor>
            <Anchor href="#components">Components</Anchor>
          </Stack>
        ) },
        { id: 'developers', label: 'Developers', children: (
          <Stack gap="sm">
            <Anchor href="#install">Install</Anchor>
            <Anchor href="#tokens">Tokens</Anchor>
          </Stack>
        ) },
      ]}
    />
  );
}
