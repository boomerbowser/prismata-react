'use client';
/* Demo: Close button, named for what it closes. */
import { CloseButton, Group } from '@prismata/react';

export default function Panel() {
  return (
    <Group gap="md" align="center">
      <CloseButton closes="the filters panel" />
      <CloseButton closes="the filters panel" variant="neutral" />
    </Group>
  );
}
