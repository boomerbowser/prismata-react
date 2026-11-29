'use client';
/* Demo: Cascader choosing a path. */
import { Cascader } from '@prismata/react';

export default function Location() {
  return (
    <Cascader
      label="Office"
      columnLabels={['Region', 'Country', 'City']}
      options={[
        { value: 'eu', label: 'Europe', children: [
          { value: 'de', label: 'Germany', children: [{ value: 'ber', label: 'Berlin' }, { value: 'muc', label: 'Munich' }] },
          { value: 'pt', label: 'Portugal', children: [{ value: 'lis', label: 'Lisbon' }] },
        ] },
        { value: 'am', label: 'Americas', children: [
          { value: 'us', label: 'United States', children: [{ value: 'nyc', label: 'New York' }] },
        ] },
      ]}
    />
  );
}
