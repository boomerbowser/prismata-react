'use client';
/* Demo: Alerts in each status, one dismissible. */
import { Alert, Button, Stack } from '@prismata/react';

export default function Statuses() {
  return (
    <Stack gap="sm">
      <Alert status="info" title="Maintenance on Sunday">Exports pause from 02:00 to 03:00 UTC.</Alert>
      <Alert status="success" title="Report sent">The board received it at 09:14.</Alert>
      <Alert status="attention" title="Card expires soon" actions={<Button variant="quiet">Update card</Button>}>
        Your card ending 4821 expires at the end of the month.
      </Alert>
      <Alert status="danger" title="Sync failed" dismissible dismissLabel="Dismiss the sync failure">
        Three files could not be uploaded.
      </Alert>
    </Stack>
  );
}
