'use client';
/* Demo: Speed dial. It is fixed to the viewport. */
import { SpeedDial } from '@prismata/react';

const plus = (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
);

export default function Create() {
  return (
    <SpeedDial
      label="Create"
      icon={plus}
      actions={[
        { id: 'doc', label: 'Document', onPress: () => {} },
        { id: 'sheet', label: 'Spreadsheet', onPress: () => {} },
        { id: 'folder', label: 'Folder', onPress: () => {} },
      ]}
    />
  );
}
