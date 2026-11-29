'use client';
/* Demo: Stock states. */
import { Group, StockIndicator } from '@prismata/react';

export default function States() {
  return (
    <Group gap="sm">
      <StockIndicator availability="in-stock" />
      <StockIndicator availability="low">Only 3 left</StockIndicator>
      <StockIndicator availability="backorder" />
      <StockIndicator availability="out-of-stock" />
    </Group>
  );
}
