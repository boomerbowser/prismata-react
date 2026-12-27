'use client';
/* Demo: Simple grid that fits as many columns as it can. */
import { Card, SimpleGrid, Text } from '@prismata/react';

export default function AutoFlow() {
  return (
    <SimpleGrid minCellWidth="160px" gap="sm">
      {['Plastic', 'Frost', 'Resin', 'Haze', 'Stone', 'Overlay'].map((m) => (
        <Card key={m} aria-label={m}><Text>{m}</Text></Card>
      ))}
    </SimpleGrid>
  );
}
