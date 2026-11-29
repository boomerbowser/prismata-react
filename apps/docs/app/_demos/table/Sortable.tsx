'use client';
/* Demo: Table with sorting. */
import { useState } from 'react';
import { Table, type TableSort } from '@prismata/react';

const rows = [
  { id: 'eu', cells: { region: 'Europe', orders: 1840, revenue: '€412,000' } },
  { id: 'us', cells: { region: 'United States', orders: 2210, revenue: '€538,000' } },
  { id: 'ap', cells: { region: 'Asia Pacific', orders: 960, revenue: '€201,000' } },
];

export default function Sortable() {
  const [sort, setSort] = useState<TableSort>({ column: 'orders', direction: 'descending' });
  const sorted = [...rows].sort((a, b) => {
    const d = Number(a.cells.orders) - Number(b.cells.orders);
    return sort.direction === 'ascending' ? d : -d;
  });
  return (
    <Table
      label="Orders by region"
      caption="This quarter"
      sort={sort}
      onSortChange={setSort}
      columns={[
        { id: 'region', header: 'Region' },
        { id: 'orders', header: 'Orders', sortable: true, align: 'end' },
        { id: 'revenue', header: 'Revenue', align: 'end' },
      ]}
      rows={sorted}
    />
  );
}
