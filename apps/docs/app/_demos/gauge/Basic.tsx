'use client';
/* Demo: Gauge with a status. */
import { Gauge } from '@prismata/react';

export default function Basic() {
  return <Gauge label="CPU" value={82} valueLabel="82%" status="attention" statusLabel="High" />;
}
