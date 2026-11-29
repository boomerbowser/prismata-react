'use client';
/* Demo: Drawer, modal and not. */
import { useState } from 'react';
import { Button, Checkbox, Drawer, Group, Stack } from '@prismata/react';

export default function Filters() {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState(false);
  return (
    <>
      <Group gap="sm">
        <Button onPress={() => setOpen(true)}>Filters</Button>
        <Button variant="quiet" onPress={() => setSide((was) => !was)}>{side ? 'Close details' : 'Details beside the page'}</Button>
      </Group>
      <Drawer title="Filters" isOpen={open} onOpenChange={setOpen} closes="the filters">
        <Stack gap="sm"><Checkbox>Open</Checkbox><Checkbox>Assigned to me</Checkbox></Stack>
      </Drawer>
      <Drawer title="Details" isOpen={side} onOpenChange={setSide} isModal={false} closes="the details">
        Created by Ada on 12 November.
      </Drawer>
    </>
  );
}
