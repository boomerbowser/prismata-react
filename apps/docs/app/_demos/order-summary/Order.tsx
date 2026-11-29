'use client';
/* Demo: Order summary. */
import { Button, OrderSummary, Text } from '@prismata/react';

export default function Order() {
  return (
    <OrderSummary reference="Order 4821" referenceText="Order 4821" state="shipped" placed="Placed on 28 November"
      actions={<Button variant="quiet">Track the parcel</Button>}>
      <Text>Lighthouse print, A3, oak frame. €87 including delivery.</Text>
    </OrderSummary>
  );
}
