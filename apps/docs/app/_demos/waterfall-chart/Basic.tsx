'use client';
/* Demo: Waterfall from revenue to profit. */
import { WaterfallChart } from '@prismata/react';

export default function Basic() {
  return (
    <WaterfallChart
      label="From revenue to profit"
      format={(v) => `€${v}k`}
      steps={[
        { name: 'Revenue', value: 1150, total: true },
        { name: 'Cost of sales', value: -420 },
        { name: 'Salaries', value: -380 },
        { name: 'Other', value: -90 },
        { name: 'Profit', value: 260, total: true },
      ]}
    />
  );
}
