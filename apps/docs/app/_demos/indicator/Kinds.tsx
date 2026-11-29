'use client';
/* Demo: Indicator marks beside the controls they describe. */
import { Group, Indicator, Text } from '@prismata/react';

export default function Kinds() {
  return (
    <Group gap="lg" align="center">
      <Group gap="xs" align="center"><Indicator kind="current" /><Text>Current</Text></Group>
      <Group gap="xs" align="center"><Indicator kind="busy" /><Text>Busy</Text></Group>
      <Group gap="xs" align="center"><Indicator kind="field" /><Text>Field</Text></Group>
    </Group>
  );
}
