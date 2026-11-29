'use client';
/* Demo: Description list. */
import { DescriptionList } from '@prismata/react';

export default function Account() {
  return (
    <DescriptionList
      items={[
        { id: 'plan', term: 'Plan', value: 'Team, billed yearly' },
        { id: 'seats', term: 'Seats', value: '18 of 25 used' },
        { id: 'renews', term: 'Renews', value: '14 March 2027' },
      ]}
    />
  );
}
