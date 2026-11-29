'use client';
/* Demo: Accordion. */
import { Accordion } from '@prismata/react';

export default function Faq() {
  return (
    <Accordion
      headingLevel={2}
      defaultExpandedKeys={['billing']}
      items={[
        { id: 'billing', title: 'When am I billed?', children: 'On the first of each month, for the seats in use that day.' },
        { id: 'seats', title: 'Can I add seats mid-month?', children: 'Yes. You pay for the rest of the month on your next invoice.' },
        { id: 'cancel', title: 'How do I cancel?', children: 'From Settings, Billing. Your data stays for 30 days.' },
      ]}
    />
  );
}
