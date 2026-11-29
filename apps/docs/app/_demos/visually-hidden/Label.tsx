'use client';
/* Demo: Visually hidden text completing a name. */
import { Button, Group, VisuallyHidden } from '@prismata/react';

export default function Label() {
  return (
    <Group gap="sm">
      {['March', 'April'].map((m) => (
        <Button key={m} variant="quiet">Download<VisuallyHidden> the {m} report</VisuallyHidden></Button>
      ))}
    </Group>
  );
}
