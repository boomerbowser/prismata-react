'use client';
/* Demo: Funnel chart. */
import { FunnelChart } from '@prismata/react';

export default function Basic() {
  return (
    <FunnelChart
      label="Sign-up funnel"
      stages={[{ name: 'Visited', value: 12000 }, { name: 'Started', value: 4200 }, { name: 'Verified', value: 2900 }, { name: 'Subscribed', value: 840 }]}
    />
  );
}
