'use client';
/* Demo: Inline confirm before a destructive action. */
import { Button, Popconfirm } from '@prismata/react';

export default function Delete() {
  return (
    <Popconfirm label="Delete this report?" description="It is removed for everyone. This cannot be undone." destructive confirmLabel="Delete" onConfirm={() => {}}>
      <Button variant="danger">Delete report</Button>
    </Popconfirm>
  );
}
