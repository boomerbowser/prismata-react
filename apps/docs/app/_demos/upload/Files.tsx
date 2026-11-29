'use client';
/* Demo: Upload with progress and a failure. */
import { Upload } from '@prismata/react';

export default function Files() {
  return (
    <Upload
      label="Documents"
      allowsMultiple
      onSelect={() => {}}
      onRemove={() => {}}
      files={[
        { id: '1', name: 'contract.pdf', size: 482_000, progress: 1 },
        { id: '2', name: 'appendix.pdf', size: 1_260_000, progress: 0.45 },
        { id: '3', name: 'scan.tiff', size: 22_400_000, error: 'Larger than the 10 MB limit.' },
      ]}
    />
  );
}
