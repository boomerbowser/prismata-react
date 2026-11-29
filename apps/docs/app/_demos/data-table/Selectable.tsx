'use client';
/* Demo: Data table with multiple selection and sorting. */
import { useState } from 'react';
import { DataTable, type DataTableSelection, type DataTableSort } from '@prismata/react';

const data = [
  { id: 'r1', name: 'Pricing page review', owner: 'Ada', due: '2026-12-02' },
  { id: 'r2', name: 'Onboarding copy', owner: 'Grace', due: '2026-12-05' },
  { id: 'r3', name: 'Dark mode captures', owner: 'Alan', due: '2026-11-30' },
];

export default function Selectable() {
  const [selected, setSelected] = useState<DataTableSelection>(new Set(['r2']));
  const [sort, setSort] = useState<DataTableSort>({ column: 'due', direction: 'ascending' });
  const rows = [...data]
    .sort((a, b) => (sort.direction === 'ascending' ? 1 : -1) * a.due.localeCompare(b.due))
    .map((r) => ({ id: r.id, name: r.name, cells: { task: r.name, owner: r.owner, due: r.due } }));
  return (
    <DataTable
      label="Tasks"
      selectionMode="multiple"
      selectedKeys={selected}
      onSelectionChange={setSelected}
      sortDescriptor={sort}
      onSortChange={setSort}
      columns={[
        { id: 'task', header: 'Task' },
        { id: 'owner', header: 'Owner' },
        { id: 'due', header: 'Due', isSortable: true },
      ]}
      rows={rows}
    />
  );
}
