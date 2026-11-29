'use client';
/* Demo: Action bar for a selection. It is fixed to the viewport. */
import { useState } from 'react';
import { ActionBar, Button, Group } from '@prismata/react';

export default function Selection() {
  const [selected, setSelected] = useState(0);
  return (
    <>
      <Group gap="sm">
        <Button onPress={() => setSelected((n) => n + 1)}>Select one more</Button>
        <Button variant="quiet" onPress={() => setSelected(0)}>Clear</Button>
      </Group>
      <ActionBar isVisible={selected > 0} selectedCount={selected}>
        <Button variant="quiet">Move</Button>
        <Button variant="quiet">Delete</Button>
      </ActionBar>
    </>
  );
}
