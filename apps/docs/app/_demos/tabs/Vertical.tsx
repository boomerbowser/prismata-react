'use client';
/* Demo: vertical tabs, for settings pages with many sections. */
import { Tabs, Text } from '@prismata/react';

export default function Vertical() {
  return (
    <Tabs
      label="Settings"
      orientation="vertical"
      items={[
        { id: 'profile', label: 'Profile', content: <Text>Name, photo and pronouns.</Text> },
        { id: 'security', label: 'Security', content: <Text>Passkeys and sessions.</Text> },
        { id: 'billing', label: 'Billing', content: <Text>Plan, invoices and tax details.</Text> },
      ]}
    />
  );
}
