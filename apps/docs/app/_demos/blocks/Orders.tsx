'use client';
/* Demo: DataTableBlock with bulk actions and pages. */
import { useState } from 'react';
import { DataTableBlock } from '@prismata/react/blocks';

const orders = Array.from({ length: 8 }, (_, i) => ({ id: `o${4821 + i}`, customer: ['Ada', 'Grace', 'Alan', 'Katherine'][i % 4], total: `€${(45 + i * 12).toFixed(2)}`, status: i % 3 ? 'Shipped' : 'Pending' }));

export default function Orders() {
  const [page, setPage] = useState(1);
  return (
    <DataTableBlock
      title="Orders"
      label="Orders"
      columns={[{ id: 'order', header: 'Order' }, { id: 'customer', header: 'Customer' }, { id: 'total', header: 'Total', align: 'end' }, { id: 'status', header: 'Status' }]}
      rows={orders.map((o) => ({ id: o.id, name: `Order ${o.id}`, cells: { order: o.id, customer: o.customer, total: o.total, status: o.status } }))}
      bulkActions={[{ id: 'ship', label: (n) => `Mark ${n} shipped`, onAction: () => {} }, { id: 'cancel', label: (n) => `Cancel ${n}`, onAction: () => {}, danger: true }]}
      page={page}
      totalPages={3}
      onPageChange={setPage}
    />
  );
}
