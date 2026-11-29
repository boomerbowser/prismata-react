'use client';
/* Demo: Drag handle on an item. */
import { Card, DragHandle, Group, Text } from '@prismata/react';

export default function Report() {
  return (
    <Card>
      <Group gap="sm" align="center">
        <DragHandle getItems={() => [{ 'text/plain': 'Quarterly report' }]} handleLabel="Drag Quarterly report" />
        <Text>Quarterly report</Text>
      </Group>
    </Card>
  );
}
