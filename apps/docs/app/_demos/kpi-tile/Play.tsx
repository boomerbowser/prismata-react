'use client';
/* Demo: one kpi tile, for the page's live controls. */
import { KpiTile } from '@prismata/react';

export default function Play() {
  return <KpiTile label="Signups" value="8,420" target="10,000" attainment={0.84} onTarget={false} attainmentLabel="84% of target" />;
}
