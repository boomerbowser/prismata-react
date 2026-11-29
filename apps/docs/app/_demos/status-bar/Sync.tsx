'use client';
/* Demo: Status bar. */
import { useState } from 'react';
import { Button, Stack, StatusBar } from '@prismata/react';

export default function Sync() {
  const [busy, setBusy] = useState(false);
  return (
    <Stack gap="md" align="start">
      <Button onPress={() => setBusy((was) => !was)}>{busy ? 'Finish syncing' : 'Sync now'}</Button>
      <StatusBar status={busy ? 'Syncing 12 files' : 'All changes saved'} state={busy ? 'busy' : 'at-rest'} />
    </Stack>
  );
}
