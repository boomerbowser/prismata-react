'use client';
/* Demo: Select. */
import { Select } from '@prismata/react';

export default function Basic() {
  return (
    <Select
      label="Region"
      options={[
        { value: 'eu', label: 'Europe' },
        { value: 'us', label: 'United States' },
        { value: 'ap', label: 'Asia Pacific', description: 'Sydney and Singapore' },
        { value: 'sa', label: 'South America', isDisabled: true },
      ]}
    />
  );
}
