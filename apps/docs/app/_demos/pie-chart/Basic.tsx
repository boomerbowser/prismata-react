'use client';
/* Demo: Pie chart. */
import { PieChart } from '@prismata/react';

export default function Basic() {
  return (
    <PieChart
      label="Traffic by source"
      slices={[{ name: 'Search', value: 46 }, { name: 'Direct', value: 28 }, { name: 'Referral', value: 16 }, { name: 'Social', value: 10 }]}
      format={(v) => `${v}%`}
    />
  );
}
