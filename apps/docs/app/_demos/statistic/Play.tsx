'use client';
/* Demo: one statistic, for the page's live controls. */
import { Statistic } from '@prismata/react';

export default function Play() {
  return <Statistic label="Revenue" value="€1.15m" trend={{ direction: 'up', label: 'Up 12% on last quarter' }} />;
}
