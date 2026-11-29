'use client';
/* Demo: Scatter chart. */
import { ScatterChart } from '@prismata/react';

export default function Basic() {
  return (
    <ScatterChart
      label="Price and satisfaction"
      xLabel="Monthly price"
      yLabel="Satisfaction"
      formatX={(v) => `€${v}`}
      series={[{ name: 'Plans', points: [{ x: 9, y: 7.1 }, { x: 19, y: 7.8 }, { x: 29, y: 8.4 }, { x: 49, y: 8.1 }, { x: 99, y: 8.9 }] }]}
    />
  );
}
