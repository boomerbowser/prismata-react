'use client';
/* Demo: Result of a task. */
import { Button, Group, Result } from '@prismata/react';

export default function Outcome() {
  return (
    <Result outcome="success" title="Payment received" headingLevel={2}
      actions={<Group gap="sm"><Button variant="primary">View receipt</Button><Button variant="quiet">Back to billing</Button></Group>}>
      €1,200 was paid on 29 November. A receipt is on its way to your email.
    </Result>
  );
}
