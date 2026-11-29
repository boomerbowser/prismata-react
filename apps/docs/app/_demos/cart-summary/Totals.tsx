'use client';
/* Demo: Cart summary. */
import { CartSummary } from '@prismata/react';

export default function Totals() {
  return (
    <CartSummary
      lines={[
        { id: 'sub', label: 'Subtotal', amount: { amount: 90, currency: 'EUR' } },
        { id: 'ship', label: 'Delivery', amount: { amount: 6, currency: 'EUR' }, note: 'Standard, 3 to 5 days' },
        { id: 'disc', label: 'Discount SPRING', amount: { amount: -9, currency: 'EUR' } },
      ]}
      total={{ amount: 87, currency: 'EUR' }}
    />
  );
}
