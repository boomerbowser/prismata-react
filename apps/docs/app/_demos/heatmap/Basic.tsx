'use client';
/* Demo: Heatmap of activity by day and hour. */
import { Heatmap } from '@prismata/react';

export default function Basic() {
  return (
    <Heatmap
      label="Sign-ins by day and time"
      rowLabels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
      columnLabels={['Morning', 'Midday', 'Afternoon', 'Evening']}
      rows={[[12, 30, 22, 8], [14, 34, 25, 9], [11, 29, 24, null], [15, 31, 27, 10], [9, 22, 18, 5]]}
    />
  );
}
