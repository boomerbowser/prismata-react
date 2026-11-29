'use client';
/* Demo: Network graph of services. */
import { NetworkGraph } from '@prismata/react';

export default function Basic() {
  return (
    <NetworkGraph
      label="Service dependencies"
      nodes={[
        { id: 'web', name: 'Web', x: 0.1, y: 0.5 },
        { id: 'api', name: 'API', x: 0.45, y: 0.5, weight: 3 },
        { id: 'db', name: 'Database', x: 0.85, y: 0.25 },
        { id: 'queue', name: 'Queue', x: 0.85, y: 0.75 },
      ]}
      edges={[{ source: 'web', target: 'api' }, { source: 'api', target: 'db' }, { source: 'api', target: 'queue' }]}
    />
  );
}
