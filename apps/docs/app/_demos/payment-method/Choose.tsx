'use client';
/* Demo: Payment method with stored cards. The card fields are your provider's. */
import { PaymentMethod, Text } from '@prismata/react';

export default function Choose() {
  return (
    <PaymentMethod
      defaultValue="visa"
      methods={[
        { value: 'visa', label: 'Visa ending 4821', detail: 'Expires 08/28' },
        { value: 'amex', label: 'Amex ending 1007', unavailable: 'Expired' },
      ]}
      provider={<Text tone="muted">Your payment provider’s card element goes here.</Text>}
    />
  );
}
