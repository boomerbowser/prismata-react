'use client';
/* Demo: Calendar heatmap of a month. */
import { CalendarHeatmap } from '@prismata/react';

const days = Array.from({ length: 30 }, (_, i) => ({ date: `2026-11-${String(i + 1).padStart(2, '0')}`, value: (i * 7) % 11 }));

export default function Basic() {
  return <CalendarHeatmap label="Commits in November" days={days} format={(v) => `${v} commits`} />;
}
