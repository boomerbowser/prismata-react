'use client';
/* Demo: Empty screen. */
import { Button, EmptyScreen } from '@prismata/react';

export default function First() {
  return (
    <EmptyScreen title="No projects yet" actions={<Button variant="primary">Create a project</Button>}>
      Projects hold your reports and the people who work on them.
    </EmptyScreen>
  );
}
