'use client';
/* Demo: Checkout steps. */
import { CheckoutSteps } from '@prismata/react';

export default function Flow() {
  return (
    <CheckoutSteps aria-label="Checkout" steps={[
      { id: 'cart', label: 'Cart', state: 'complete' },
      { id: 'address', label: 'Address', state: 'complete' },
      { id: 'payment', label: 'Payment', state: 'current' },
      { id: 'review', label: 'Review' },
    ]} />
  );
}
