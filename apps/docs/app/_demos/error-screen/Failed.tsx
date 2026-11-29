'use client';
/* Demo: Error screen. */
import { Button, ErrorScreen, Group } from '@prismata/react';

export default function Failed() {
  return (
    <ErrorScreen title="The report could not load" code="Error 503"
      actions={<Group gap="sm"><Button variant="primary">Try again</Button><Button variant="quiet">Go to reports</Button></Group>}>
      The reporting service is not responding. Your data is safe.
    </ErrorScreen>
  );
}
