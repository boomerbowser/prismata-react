'use client';
/* The Blocks index's picture of CartDrawer, open. */
import { Image } from '@prismata/react';
import { CartDrawer } from '@prismata/react/blocks';

const nothing = () => {};
const price = { amount: 45, currency: 'EUR' };

export default function Cart() {
  return (
    <CartDrawer
      isOpen onOpenChange={nothing} onQuantityChange={nothing} onRemove={nothing} onCheckout={nothing}
      lines={[{ id: 'l', name: 'Lighthouse print', nameText: 'Lighthouse print', detail: 'A3, oak frame', media: <Image src="/demo/lighthouse.jpg" alt="" ratio={1} />,
        quantity: 1, maxQuantity: 5, unitPrice: price, subtotal: price }]}
      summary={[{ id: 'sub', label: 'Subtotal', amount: price }]}
      total={price}
    />
  );
}
