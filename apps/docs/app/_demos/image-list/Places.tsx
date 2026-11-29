'use client';
/* Demo: Image list with captions. */
import { ImageList } from '@prismata/react';

export default function Places() {
  return (
    <ImageList
      label="Places"
      ratio={4 / 3}
      minTileWidth="180px"
      items={[
        { id: 'pier', src: '/demo/pier.jpg', alt: 'A pier on a grey morning', caption: 'Pier' },
        { id: 'lighthouse', src: '/demo/lighthouse.jpg', alt: 'A lighthouse above the rocks', caption: 'Lighthouse' },
        { id: 'headland', src: '/demo/headland.jpg', alt: 'A green headland over the sea', caption: 'Headland' },
        { id: 'town', src: '/demo/hill-town.jpg', alt: 'A white hill town over the sea', caption: 'Hill town' },
      ]}
    />
  );
}
