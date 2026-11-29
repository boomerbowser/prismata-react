'use client';
/* Demo: Group of actions that wraps when space runs out. */
import { Button, Group } from '@prismata/react';

export default function Toolbar() {
  return (
    <Group gap="sm" align="center">
      <Button variant="primary">Publish</Button>
      <Button>Preview</Button>
      <Button variant="quiet">Schedule</Button>
      <Button variant="quiet">Share</Button>
    </Group>
  );
}
