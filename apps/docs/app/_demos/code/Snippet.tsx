'use client';
/* Demo: Inline code and a copyable block. */
import { Code, Stack, Text } from '@prismata/react';

export default function Snippet() {
  return (
    <Stack gap="sm">
      <Text>Set <Code>mode="system"</Code> to follow the operating system.</Text>
      <Code block copyable copyLabel="Copy the provider">{'<PrismataProvider palette="prism" mode="system">'}</Code>
    </Stack>
  );
}
