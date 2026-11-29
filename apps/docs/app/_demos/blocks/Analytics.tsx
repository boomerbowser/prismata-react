'use client';
/* Demo: AnalyticsPanel with a range control. */
import { useState } from 'react';
import { LineChart, SegmentedControl } from '@prismata/react';
import { AnalyticsPanel } from '@prismata/react/blocks';

export default function Analytics() {
  const [range, setRange] = useState('6m');
  return (
    <AnalyticsPanel
      title="Active users"
      controls={<SegmentedControl label="Range" labelHidden value={range} onChange={setRange} options={[{ value: '3m', label: '3 months' }, { value: '6m', label: '6 months' }]} />}
    >
      <LineChart
        label="Active users"
        categories={range === '3m' ? ['Sep', 'Oct', 'Nov'] : ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']}
        series={[{ name: 'Users', values: range === '3m' ? [10.1, 11.0, 11.6] : [8.2, 8.9, 9.4, 10.1, 11.0, 11.6] }]}
        format={(v) => `${v}k`}
      />
    </AnalyticsPanel>
  );
}
