'use client';
/* Demo: KPI tiles against targets. */
import { KpiTile, SimpleGrid } from '@prismata/react';

export default function Target() {
  return (
    <SimpleGrid minCellWidth="220px" gap="md">
      <KpiTile label="Signups" value="8,420" target="10,000" attainment={0.84} onTarget={false} attainmentLabel="84% of target" />
      <KpiTile label="Uptime" value="99.97" unit="%" target="99.9%" attainment={1} onTarget attainmentLabel="On target" />
    </SimpleGrid>
  );
}
