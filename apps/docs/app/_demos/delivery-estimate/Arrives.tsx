'use client';
/* Demo: Delivery estimate with an absolute date. */
import { DeliveryEstimate, Stack } from '@prismata/react';

export default function Arrives() {
  return (
    <Stack gap="xs">
      <DeliveryEstimate on={new Date('2026-12-03T12:00:00Z')} relative="in 4 days" />
      <DeliveryEstimate loading />
    </Stack>
  );
}
