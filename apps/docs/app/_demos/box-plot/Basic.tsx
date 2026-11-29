'use client';
/* Demo: Box plot of response times. */
import { BoxPlot } from '@prismata/react';

export default function Basic() {
  return (
    <BoxPlot
      label="Response time by region"
      format={(v) => `${v} ms`}
      boxes={[
        { name: 'Europe', low: 42, q1: 61, median: 74, q3: 92, high: 130, outliers: [210] },
        { name: 'Americas', low: 55, q1: 80, median: 96, q3: 120, high: 170 },
        { name: 'Asia Pacific', low: 70, q1: 98, median: 118, q3: 150, high: 220, outliers: [340, 360] },
      ]}
    />
  );
}
