'use client';
/* Demo: Tree view of files. */
import { TreeView } from '@prismata/react';

export default function Files() {
  return (
    <TreeView
      label="Files"
      selectionMode="single"
      defaultExpandedKeys={['src']}
      items={[
        { id: 'src', label: 'src', children: [
          { id: 'components', label: 'components', children: [
            { id: 'button', label: 'Button.tsx' },
            { id: 'tabs', label: 'Tabs.tsx' },
          ] },
          { id: 'index', label: 'index.ts' },
        ] },
        { id: 'docs', label: 'docs', children: [{ id: 'readme', label: 'README.md' }] },
        { id: 'legacy', label: 'legacy', isDisabled: true },
      ]}
    />
  );
}
