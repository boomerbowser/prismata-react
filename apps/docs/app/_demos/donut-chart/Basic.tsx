'use client';
/* Demo: Donut chart with a centre total. */
import { DonutChart } from '@prismata/react';

export default function Basic() {
  return (
    <DonutChart
      label="Seats by plan"
      centre="1,240 seats"
      slices={[{ name: 'Team', value: 720 }, { name: 'Business', value: 380 }, { name: 'Enterprise', value: 140 }]}
    />
  );
}
