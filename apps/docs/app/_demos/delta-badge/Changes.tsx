'use client';
/* Demo: Delta badges. */
import { DeltaBadge, Group } from '@prismata/react';

export default function Changes() {
  return (
    <Group gap="sm">
      <DeltaBadge value={0.124} format={{ style: 'percent', maximumFractionDigits: 1 }} description="revenue" />
      <DeltaBadge value={-0.031} format={{ style: 'percent', maximumFractionDigits: 1 }} description="churn" />
      <DeltaBadge value={0} description="refunds" />
    </Group>
  );
}
