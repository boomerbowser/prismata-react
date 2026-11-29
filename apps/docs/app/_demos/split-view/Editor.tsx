'use client';
/* Demo: Split view with a keyboard-resizable divider. */
import { Card, SplitView, Text } from '@prismata/react';

export default function Editor() {
  return (
    <SplitView aria-label="Editor and preview" defaultSize={50} minSize={25} maxSize={75} secondary={<Card><Text>Preview</Text></Card>} style={{ blockSize: 200 }}>
      <Card><Text>Editor</Text></Card>
    </SplitView>
  );
}
