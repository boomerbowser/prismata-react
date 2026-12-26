'use client';
/* Demo: Resizable region beside a secondary one. */
import { Resizable, Text } from '@prismata/react';

export default function Split() {
  return (
    <Resizable aria-label="Sidebar width" defaultSize={220} minSize={160} maxSize={400} secondary={<Text>Content</Text>} style={{ blockSize: 180 }}>
      <Text>Sidebar</Text>
    </Resizable>
  );
}
