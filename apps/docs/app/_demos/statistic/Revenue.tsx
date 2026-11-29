'use client';
/* Demo: Statistics with trends. */
import { Group, Statistic } from '@prismata/react';

export default function Revenue() {
  return (
    <Group gap="xl">
      <Statistic label="Revenue" value="€1.15m" trend={{ direction: 'up', label: 'Up 12% on last quarter' }} />
      <Statistic label="Churn" value="2.4" unit="%" trend={{ direction: 'down', label: 'Down 0.3 points' }} />
      <Statistic label="Active seats" value="18,402" loading />
    </Group>
  );
}
