'use client';
/* Demo: Meter group of storage use. */
import { MeterGroup } from '@prismata/react';

export default function Storage() {
  return (
    <MeterGroup
      label="Storage"
      total={100}
      format={(v) => `${v} GB`}
      segments={[
        { name: 'Documents', value: 34 },
        { name: 'Photos', value: 22, status: 'info' },
        { name: 'Backups', value: 18, status: 'attention' },
      ]}
    />
  );
}
