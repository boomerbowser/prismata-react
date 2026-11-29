'use client';
/* Demo: Click away closing a custom panel. Escape closes it too. */
import { useState } from 'react';
import { Button, Card, ClickAway, Stack, Text } from '@prismata/react';

export default function Menu() {
  const [open, setOpen] = useState(false);
  return (
    <Stack gap="sm" align="start">
      <Button onPress={() => setOpen(true)}>Open panel</Button>
      {open ? (
        <ClickAway onDismiss={() => setOpen(false)}>
          <Card aria-label="Panel" onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}>
            <Stack gap="xs" align="start"><Text>Click outside, or press Escape.</Text><Button onPress={() => setOpen(false)}>Close</Button></Stack>
          </Card>
        </ClickAway>
      ) : null}
    </Stack>
  );
}
