'use client';
/* Demo: Portal rendering outside its parent's clipping. */
import { Card, Portal, Text } from '@prismata/react';

export default function ToBody() {
  return (
    <div style={{ overflow: 'hidden', blockSize: 60 }}>
      <Text>This box clips its content. The note below is portalled to the body, so it is not clipped.</Text>
      <Portal>
        <Card aria-label="Portalled note" style={{ position: 'fixed', insetBlockEnd: 16, insetInlineStart: 16, zIndex: 30 }}>
          <Text>Rendered in document.body.</Text>
        </Card>
      </Portal>
    </div>
  );
}
