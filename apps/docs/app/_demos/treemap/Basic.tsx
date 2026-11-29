'use client';
/* Demo: Treemap of a budget. */
import { Treemap } from '@prismata/react';

export default function Basic() {
  return (
    <Treemap
      label="Budget by team"
      format={(v) => `€${v}k`}
      root={{ name: 'Budget', children: [
        { name: 'Engineering', children: [{ name: 'Platform', value: 420 }, { name: 'Web', value: 260 }] },
        { name: 'Design', value: 180 },
        { name: 'Sales', value: 310 },
      ] }}
    />
  );
}
