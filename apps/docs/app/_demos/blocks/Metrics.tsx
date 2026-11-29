'use client';
/* Demo: MetricsRow of stat cards. */
import { StatCard } from '@prismata/react';
import { MetricsRow } from '@prismata/react/blocks';

export default function Metrics() {
  return (
    <MetricsRow label="Key figures, this quarter">
      <StatCard label="Revenue" value="€1.15m" period="This quarter" trend={{ direction: 'up', label: 'Up 12%' }} />
      <StatCard label="Active seats" value="18,402" period="Today" trend={{ direction: 'up', label: 'Up 210' }} />
      <StatCard label="Churn" value="2.4" unit="%" period="This quarter" trend={{ direction: 'down', label: 'Down 0.3 points' }} />
      <StatCard label="Disputes" value="0" period="This quarter" empty="No disputes" />
    </MetricsRow>
  );
}
