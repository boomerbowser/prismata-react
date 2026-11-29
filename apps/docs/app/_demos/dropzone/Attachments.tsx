'use client';
/* Demo: Drop zone with its button. */
import { DropZone } from '@prismata/react';

export default function Attachments() {
  return (
    <DropZone
      label="Attachments"
      description="Drop files here, or choose them. Up to 10 MB each."
      allowsMultiple
      onDrop={() => {}}
      onSelect={() => {}}
    />
  );
}
