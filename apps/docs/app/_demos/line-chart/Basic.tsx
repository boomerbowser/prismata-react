'use client';
/* Demo: Line chart. */
import { LineChart } from '@prismata/react';

export default function Basic() {
  return (
    <LineChart
      label="Active users"
      categories={['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']}
      series={[{ name: 'Web', values: [8.2, 8.9, 9.4, 10.1, 11.0, 11.6] }, { name: 'Mobile', values: [5.1, 5.6, 6.4, 6.8, 7.9, 8.8] }]}
      curve="smooth"
      format={(v) => `${v}k`}
    />
  );
}
