'use client';
/* Demo: Shipping selector. */
import { ShippingSelector } from '@prismata/react';

export default function Delivery() {
  return (
    <ShippingSelector defaultValue="standard" options={[
      { value: 'standard', label: 'Standard', price: { amount: 6, currency: 'EUR' }, estimate: '3 to 5 working days' },
      { value: 'express', label: 'Express', price: { amount: 14, currency: 'EUR' }, estimate: 'Next working day' },
      { value: 'collect', label: 'Collect in store', price: { amount: 0, currency: 'EUR' }, estimate: 'From tomorrow', unavailable: 'Not for framed prints' },
    ]} />
  );
}
