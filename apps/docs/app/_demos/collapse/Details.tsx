'use client';
/* Demo: Collapse controlled by a button. */
import { useState } from 'react';
import { Button, Collapse, Stack, Text } from '@prismata/react';

export default function Details() {
  const [open, setOpen] = useState(false);
  return (
    <Stack gap="sm" align="start">
      <Button aria-expanded={open} aria-controls="demo-collapse" onPress={() => setOpen((was) => !was)}>
        {open ? 'Hide details' : 'Show details'}
      </Button>
      <Collapse id="demo-collapse" isExpanded={open}>
        <Text>The export includes every report from the last 90 days, as CSV.</Text>
      </Collapse>
    </Stack>
  );
}
