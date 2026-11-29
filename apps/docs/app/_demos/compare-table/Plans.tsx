'use client';
/* Demo: Compare table. */
import { CompareTable } from '@prismata/react';

export default function Plans() {
  return (
    <CompareTable
      label="Compare plans"
      products={[{ id: 'team', label: 'Team' }, { id: 'business', label: 'Business' }]}
      attributes={[
        { id: 'seats', label: 'Seats', values: ['Up to 25', 'Unlimited'] },
        { id: 'sso', label: 'Single sign-on', values: ['No', 'Yes'] },
        { id: 'support', label: 'Support', values: ['Email', 'Email'] },
      ]}
    />
  );
}
