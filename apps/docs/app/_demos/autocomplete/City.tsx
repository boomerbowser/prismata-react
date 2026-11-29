'use client';
/* Demo: Autocomplete, which keeps whatever was typed. */
import { Autocomplete } from '@prismata/react';

export default function City() {
  return (
    <Autocomplete
      label="City"
      description="Choose a suggestion, or type any city."
      options={['Amsterdam', 'Athens', 'Barcelona', 'Berlin', 'Lisbon', 'London'].map((c) => ({ value: c, label: c }))}
    />
  );
}
