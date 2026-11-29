'use client';
/* Demo: CartDrawer. */
import { useState } from 'react';
import { Button, Image } from '@prismata/react';
import { CartDrawer } from '@prismata/react/blocks';

export default function Cart() {
  const [open, setOpen] = useState(false);
  const [qty, setQty] = useState(1);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Basket ({qty})</Button>
      <CartDrawer
        isOpen={open}
        onOpenChange={setOpen}
        lines={[{ id: 'l', name: 'Lighthouse print', nameText: 'Lighthouse print', detail: 'A3, oak frame', media: <Image src="/demo/lighthouse.jpg" alt="" ratio={1} />,
          quantity: qty, maxQuantity: 5, unitPrice: { amount: 45, currency: 'EUR' }, subtotal: { amount: 45 * qty, currency: 'EUR' } }]}
        summary={[{ id: 'sub', label: 'Subtotal', amount: { amount: 45 * qty, currency: 'EUR' } }]}
        total={{ amount: 45 * qty, currency: 'EUR' }}
        onQuantityChange={(_id, n) => setQty(n)}
        onRemove={() => setQty(0)}
        onCheckout={() => setOpen(false)}
      />
    </>
  );
}
