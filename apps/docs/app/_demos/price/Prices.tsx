'use client';
/* Demo: Prices in the provider's locale. */
import { Price, Stack } from '@prismata/react';

export default function Prices() {
  return (
    <Stack gap="xs">
      <Price value={{ amount: 48, currency: 'EUR' }} />
      <Price value={{ amount: 1299.5, currency: 'USD' }} />
      <Price value={{ amount: 3200, currency: 'JPY' }} currencyDisplay="code" />
    </Stack>
  );
}
