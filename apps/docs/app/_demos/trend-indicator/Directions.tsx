'use client';
/* Demo: Trend indicators. */
import { Group, TrendIndicator } from '@prismata/react';

export default function Directions() {
  return (
    <Group gap="lg">
      <TrendIndicator direction="up">Up 12%</TrendIndicator>
      <TrendIndicator direction="down">Down 4%</TrendIndicator>
      <TrendIndicator direction="flat">No change</TrendIndicator>
    </Group>
  );
}
