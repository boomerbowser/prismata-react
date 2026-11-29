'use client';
/* Demo: Radar chart. */
import { RadarChart } from '@prismata/react';

export default function Basic() {
  return (
    <RadarChart
      label="Plan comparison"
      axes={['Speed', 'Storage', 'Support', 'Security', 'Price']}
      domain={[0, 10]}
      series={[{ name: 'Team', values: [7, 6, 5, 8, 8] }, { name: 'Business', values: [9, 8, 8, 9, 5] }]}
    />
  );
}
