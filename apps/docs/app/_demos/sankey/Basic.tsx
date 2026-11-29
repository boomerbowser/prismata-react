'use client';
/* Demo: Sankey of traffic flows. */
import { Sankey } from '@prismata/react';

export default function Basic() {
  return (
    <Sankey
      label="Where visitors go"
      nodes={[{ name: 'Search' }, { name: 'Direct' }, { name: 'Pricing' }, { name: 'Docs' }, { name: 'Sign-up' }]}
      links={[
        { source: 'Search', target: 'Pricing', value: 40 }, { source: 'Search', target: 'Docs', value: 30 },
        { source: 'Direct', target: 'Pricing', value: 20 }, { source: 'Pricing', target: 'Sign-up', value: 25 },
        { source: 'Docs', target: 'Sign-up', value: 10 },
      ]}
    />
  );
}
