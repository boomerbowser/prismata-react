'use client';
/* Demo: Stat cards. */
import { SimpleGrid, StatCard } from '@prismata/react';

export default function Row() {
  return (
    <SimpleGrid minCellWidth="200px" gap="md">
      <StatCard label="Revenue" value="€1.15m" period="This quarter" trend={{ direction: 'up', label: 'Up 12%' }} />
      <StatCard label="Refunds" value="€8,400" period="This quarter" trend={{ direction: 'down', label: 'Down 3%' }} />
      <StatCard label="Disputes" value="0" period="This quarter" empty="No disputes this quarter" />
    </SimpleGrid>
  );
}
