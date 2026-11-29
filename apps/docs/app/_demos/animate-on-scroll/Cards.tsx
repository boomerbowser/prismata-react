'use client';
/* Demo: Cards that play list-in as they scroll into view. */
import { AnimateOnScroll, Card, Stack, Text } from '@prismata/react';

export default function Cards() {
  return (
    <Stack gap="sm">
      {['Plastic', 'Frost', 'Resin'].map((m) => (
        <AnimateOnScroll key={m}>
          <Card aria-label={m}><Text>{m}</Text></Card>
        </AnimateOnScroll>
      ))}
    </Stack>
  );
}
