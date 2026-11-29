'use client';
/* Demo: Discount badge stating what is reduced from what. */
import { DiscountBadge, Group } from '@prismata/react';

export default function Sale() {
  return (
    <Group gap="sm">
      <DiscountBadge from={{ amount: 60, currency: 'EUR' }} to={{ amount: 45, currency: 'EUR' }} />
      <DiscountBadge from={{ amount: 60, currency: 'EUR' }} to={{ amount: 45, currency: 'EUR' }} show="amount" />
    </Group>
  );
}
