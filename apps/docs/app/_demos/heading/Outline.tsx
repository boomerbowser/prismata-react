'use client';
/* Demo: Headings follow the outline; steps set the size. */
import { Stack, Text, Title } from '@prismata/react';

export default function Outline() {
  return (
    <Stack gap="xs">
      <Title level={2} step="heading">Billing</Title>
      <Text>Plan, seats and invoices.</Text>
      <Title level={3} step="subheading">Invoices</Title>
      <Text>Every invoice from the last two years.</Text>
    </Stack>
  );
}
