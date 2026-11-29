'use client';
/* Demo: Router provider sending links through your router. */
import { useState } from 'react';
import { NavLink, RouterProvider, Stack, Text } from '@prismata/react';

export default function Client() {
  const [path, setPath] = useState('#reports');
  return (
    <RouterProvider navigate={setPath}>
      <Stack gap="sm" align="start">
        <NavLink href="#reports" isCurrent={path === '#reports'}>Reports</NavLink>
        <NavLink href="#settings" isCurrent={path === '#settings'}>Settings</NavLink>
        <Text>Routed to {path}, without reloading the page.</Text>
      </Stack>
    </RouterProvider>
  );
}
