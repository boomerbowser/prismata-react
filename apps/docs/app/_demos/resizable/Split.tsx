'use client';
/* Demo: Resizable region beside a secondary one. */
import { Card, Resizable, Text } from '@prismata/react';

export default function Split() {
  return (
    <Resizable aria-label="Sidebar width" defaultSize={220} minSize={160} maxSize={400} secondary={<Card><Text>Content</Text></Card>} style={{ blockSize: 180 }}>
      <Card><Text>Sidebar</Text></Card>
    </Resizable>
  );
}
