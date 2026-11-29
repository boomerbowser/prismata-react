'use client';
/* Demo: Ring progress. */
import { Group, RingProgress } from '@prismata/react';

export default function Storage() {
  return (
    <Group gap="xl">
      <RingProgress label="Storage used" value={72} valueLabel="72 of 100 GB" centre="72%" />
      <RingProgress label="Indexing" size={72} />
    </Group>
  );
}
