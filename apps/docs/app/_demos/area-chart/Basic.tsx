'use client';
/* Demo: Stacked area chart. */
import { AreaChart } from '@prismata/react';

export default function Basic() {
  return (
    <AreaChart
      label="Storage by type"
      categories={['Jan', 'Feb', 'Mar', 'Apr', 'May']}
      stacked
      series={[{ name: 'Documents', values: [20, 24, 27, 31, 34] }, { name: 'Photos', values: [12, 14, 18, 19, 22] }]}
      format={(v) => `${v} GB`}
    />
  );
}
