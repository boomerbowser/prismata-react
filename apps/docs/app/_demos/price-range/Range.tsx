'use client';
/* Demo: Price range read as a sentence. */
import { PriceRange, Stack } from '@prismata/react';

export default function Range() {
  return (
    <Stack gap="xs">
      <PriceRange from={{ amount: 24, currency: 'EUR' }} to={{ amount: 120, currency: 'EUR' }} />
      <PriceRange from={{ amount: 24, currency: 'EUR' }} />
    </Stack>
  );
}
