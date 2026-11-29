'use client';
/* Demo: Upload zone, a drop surface with the list beneath. */
import { UploadZone } from '@prismata/react';

export default function Assets() {
  return (
    <UploadZone
      label="Brand assets"
      description="Drop images here, or choose them."
      allowsMultiple
      onSelect={() => {}}
      files={[{ id: 'a', name: 'logo.svg', size: 12_400, progress: 1 }, { id: 'b', name: 'hero.jpg', size: 2_300_000, progress: 0.7 }]}
    />
  );
}
