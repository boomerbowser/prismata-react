'use client';
/* Demo: Stepper, horizontal. */
import { Stepper } from '@prismata/react';

export default function Checkout() {
  return (
    <Stepper
      aria-label="Checkout"
      steps={[
        { id: 'cart', label: 'Cart', state: 'complete' },
        { id: 'delivery', label: 'Delivery', state: 'current' },
        { id: 'payment', label: 'Payment' },
        { id: 'review', label: 'Review' },
      ]}
    />
  );
}
