'use client';
/* Demo: View stack, pushing and popping views. */
import { useState } from 'react';
import { Button, Stack, Text, ViewStack } from '@prismata/react';

export default function Settings() {
  const [depth, setDepth] = useState(1);
  const views = [
    { id: 'settings', label: 'Settings', children: <Stack gap="sm" align="start"><Text>Account, billing and notifications.</Text><Button onPress={() => setDepth(2)}>Open billing</Button></Stack> },
    { id: 'billing', label: 'Billing', children: <Stack gap="sm" align="start"><Text>Team plan, renews 14 March.</Text><Button onPress={() => setDepth(3)}>Open invoices</Button></Stack> },
    { id: 'invoices', label: 'Invoices', children: <Text>Twelve invoices this year.</Text> },
  ].slice(0, depth);
  return <ViewStack views={views} onPop={() => setDepth((d) => Math.max(1, d - 1))} style={{ minBlockSize: 160 }} />;
}
