'use client';
/* Demo: Drag handle on an item. The item is a Haze row, so it sits in a frame. */
import { DragHandle } from '@prismata/react';

export default function Report() {
  return (
    <div className="pr-resin panel" style={{ padding: 'var(--pr-floor-nest)' }}>
      <DragHandle getItems={() => [{ 'text/plain': 'Quarterly report' }]} handleLabel="Drag Quarterly report">
        Quarterly report
      </DragHandle>
    </div>
  );
}
