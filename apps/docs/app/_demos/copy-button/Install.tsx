'use client';
/* Demo: Copy button beside the value it copies. */
import { CopyButton, Group, Text } from '@prismata/react';

export default function Install() {
  const command = 'npm i @prismata/react';
  return (
    <Group gap="sm" align="center">
      <Text as="span"><code>{command}</code></Text>
      <CopyButton value={command} label="Copy the install command" />
    </Group>
  );
}
