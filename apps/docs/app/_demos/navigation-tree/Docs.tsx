'use client';
/* Demo: Navigation tree with the current page marked. */
import { NavigationTree } from '@prismata/react';

export default function Docs() {
  return (
    <NavigationTree
      label="Guide sections"
      selectedRoute="#stone"
      defaultExpandedKeys={['materials']}
      items={[
        { id: 'start', label: 'Getting started', href: '#start' },
        { id: 'materials', label: 'Materials', children: [
          { id: 'plastic', label: 'Plastic', href: '#plastic' },
          { id: 'frost', label: 'Frost', href: '#frost' },
          { id: 'stone', label: 'Stone', href: '#stone' },
        ] },
        { id: 'motion', label: 'Motion', href: '#motion' },
      ]}
    />
  );
}
