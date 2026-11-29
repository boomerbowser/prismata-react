'use client';
/* Demo: Combobox that filters as you type. */
import { ComboBox } from '@prismata/react';

const countries = ['Australia', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Denmark', 'France', 'Germany', 'Ireland', 'Japan', 'Portugal', 'Spain']
  .map((c) => ({ value: c.toLowerCase(), label: c }));

export default function Countries() {
  return <ComboBox label="Country" options={countries} placeholder="Start typing" emptyMessage="No country matches" />;
}
