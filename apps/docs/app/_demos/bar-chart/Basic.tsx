'use client';
/* Demo: Bar chart of two series. */
import { BarChart } from '@prismata/react';

export default function Basic() {
  return (
    <BarChart
      label="Revenue by quarter"
      categories={['Q1', 'Q2', 'Q3', 'Q4']}
      series={[{ name: '2025', values: [310, 340, 365, 402] }, { name: '2026', values: [355, 390, 412, null] }]}
      format={(v) => `€${v}k`}
    />
  );
}
