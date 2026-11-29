'use client';
/* Demo: Number formatter. */
import { NumberFormatter, Stack } from '@prismata/react';

export default function Figures() {
  return (
    <Stack gap="xs">
      <NumberFormatter value={1150000} format={{ style: 'currency', currency: 'EUR', notation: 'compact' }} />
      <NumberFormatter value={0.124} format={{ style: 'percent', maximumFractionDigits: 1 }} />
      <NumberFormatter value={18402} tabular />
    </Stack>
  );
}
