'use client';
/* Demo: Transfer between two named lists. */
import { Transfer } from '@prismata/react';

export default function Permissions() {
  return (
    <Transfer
      sourceLabel="Available permissions"
      targetLabel="Granted"
      defaultValue={['read']}
      items={[
        { value: 'read', label: 'Read reports' },
        { value: 'write', label: 'Edit reports' },
        { value: 'share', label: 'Share externally' },
        { value: 'billing', label: 'Manage billing' },
        { value: 'owner', label: 'Transfer ownership', isDisabled: true },
      ]}
    />
  );
}
