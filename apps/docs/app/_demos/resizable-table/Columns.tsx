'use client';
/* Demo: Resizable table. */
import { ResizableTable } from '@prismata/react';

export default function Columns() {
  return (
    <ResizableTable
      label="Deployments"
      columns={[
        { id: 'service', header: 'Service' },
        { id: 'version', header: 'Version' },
        { id: 'when', header: 'Deployed', isResizable: false },
      ]}
      rows={[
        { id: 'a', name: 'API', cells: { service: 'API', version: '4.12.0', when: 'Today, 10:02' } },
        { id: 'b', name: 'Web', cells: { service: 'Web', version: '2.3.1', when: 'Yesterday' } },
      ]}
    />
  );
}
