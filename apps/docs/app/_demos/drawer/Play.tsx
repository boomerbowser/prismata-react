'use client';
/* Demo: one drawer, for the page's live controls. */
import { useState } from 'react';
import { Button, Checkbox, Drawer, Stack } from '@prismata/react';

export default function Play() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Filters</Button>
      <Drawer title="Filters" isOpen={open} onOpenChange={setOpen} closes="the filters">
        <Stack gap="sm">
          <Checkbox>Open</Checkbox>
          <Checkbox>Assigned to me</Checkbox>
        </Stack>
      </Drawer>
    </>
  );
}
