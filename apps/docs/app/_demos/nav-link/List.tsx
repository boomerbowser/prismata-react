'use client';
/* Demo: Nav links with the current destination marked. */
import { NavLink, Stack } from '@prismata/react';

export default function List() {
  return (
    <nav aria-label="Settings">
      <Stack gap="2xs" align="start">
        <NavLink href="#profile" isCurrent>Profile</NavLink>
        <NavLink href="#security">Security</NavLink>
        <NavLink href="#billing" trailing={<span>3</span>}>Billing</NavLink>
      </Stack>
    </nav>
  );
}
