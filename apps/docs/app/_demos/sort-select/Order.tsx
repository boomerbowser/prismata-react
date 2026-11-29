'use client';
/* Demo: Sort select. */
import { SortSelect } from '@prismata/react';

export default function Order() {
  return (
    <SortSelect defaultSelectedKey="new" options={[
      { value: 'new', label: 'Newest' }, { value: 'price-asc', label: 'Price, low to high' }, { value: 'price-desc', label: 'Price, high to low' },
    ]} />
  );
}
