'use client';
/* Demo: Timeline of an order. */
import { Timeline } from '@prismata/react';

export default function Order() {
  return (
    <Timeline
      label="Order 4821"
      items={[
        { id: 'placed', title: 'Order placed', meta: '28 Nov, 09:14', status: 'complete' },
        { id: 'packed', title: 'Packed', meta: '28 Nov, 15:40', status: 'complete' },
        { id: 'transit', title: 'In transit', meta: 'Expected 2 Dec', status: 'current', children: 'With the courier in Lisbon.' },
        { id: 'delivered', title: 'Delivered', status: 'upcoming' },
      ]}
    />
  );
}
