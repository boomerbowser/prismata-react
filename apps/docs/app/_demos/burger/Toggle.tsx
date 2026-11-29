'use client';
/* Demo: Burger disclosing navigation. */
import { useState } from 'react';
import { Burger, NavLink, Stack } from '@prismata/react';

export default function Toggle() {
  const [open, setOpen] = useState(false);
  return (
    <Stack gap="md" align="start">
      <Burger isOpen={open} onOpenChange={setOpen} controls="demo-burger-nav" label="Navigation" />
      <nav id="demo-burger-nav" aria-label="Site" hidden={!open}>
        <Stack gap="2xs" align="start">
          <NavLink href="#home" isCurrent>Home</NavLink>
          <NavLink href="#pricing">Pricing</NavLink>
        </Stack>
      </nav>
    </Stack>
  );
}
