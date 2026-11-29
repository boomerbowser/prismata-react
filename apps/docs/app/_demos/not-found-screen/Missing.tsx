'use client';
/* Demo: Not found screen. */
import { Button, Group, NotFoundScreen } from '@prismata/react';

export default function Missing() {
  return (
    <NotFoundScreen title="This report does not exist"
      actions={<Group gap="sm"><Button variant="primary">Go to reports</Button><Button variant="quiet">Search</Button></Group>}>
      It may have been deleted, or the link may be mistyped.
    </NotFoundScreen>
  );
}
