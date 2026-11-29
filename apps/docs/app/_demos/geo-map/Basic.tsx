'use client';
/* Demo: Geographic map with your own GeoJSON. The regions here are fictional
   squares: the topology, and its borders, are always the product's. */
import { GeoMap } from '@prismata/react';

const square = (id: string, name: string, x: number, y: number) => ({
  type: 'Feature' as const,
  id,
  properties: { name },
  geometry: { type: 'Polygon' as const, coordinates: [[[x, y], [x + 9, y], [x + 9, y + 9], [x, y + 9], [x, y]]] },
});

export default function Basic() {
  return (
    <GeoMap
      label="Sales by region"
      features={[square('nw', 'North west', 0, 10), square('ne', 'North east', 10, 10), square('sw', 'South west', 0, 0), square('se', 'South east', 10, 0)]}
      values={{ nw: 120, ne: 340, sw: 80 }}
      projection="mercator"
    />
  );
}
