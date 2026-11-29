'use client';
/* Demo: Focus trap around a panel, with a way out. */
import { useState } from 'react';
import { Button, Card, FocusTrap, Stack, TextInput } from '@prismata/react';

export default function Panel() {
  const [active, setActive] = useState(false);
  return (
    <Stack gap="md" align="start">
      <Button onPress={() => setActive(true)}>Edit inline</Button>
      {active ? (
        <FocusTrap>
          <Card aria-label="Inline editor">
            <Stack gap="sm" align="start">
              <TextInput label="Title" defaultValue="Quarterly report" />
              <Button variant="primary" onPress={() => setActive(false)}>Done</Button>
            </Stack>
          </Card>
        </FocusTrap>
      ) : null}
    </Stack>
  );
}
