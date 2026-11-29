'use client';
/* Demo: Cart item with quantity and removal. */
import { useState } from 'react';
import { CartItem, Image } from '@prismata/react';

export default function Line() {
  const [qty, setQty] = useState(2);
  return (
    <CartItem
      name="Lighthouse print" nameText="Lighthouse print" detail="A3, oak frame"
      media={<Image src="/demo/lighthouse.jpg" alt="" ratio={1} />}
      quantity={qty} onQuantityChange={setQty} maxQuantity={5}
      unitPrice={{ amount: 45, currency: 'EUR' }} subtotal={{ amount: 45 * qty, currency: 'EUR' }}
      onRemove={() => {}}
    />
  );
}
