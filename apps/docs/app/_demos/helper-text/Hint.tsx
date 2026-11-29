'use client';
/* Demo: Helper text for something that is not a field. */
import { HelperText, Stack, Switch } from '@prismata/react';

export default function Hint() {
  return (
    <Stack gap="2xs" align="start">
      <Switch aria-describedby="sync-hint">Sync over mobile data</Switch>
      <HelperText id="sync-hint">Large files wait for Wi-Fi.</HelperText>
      <HelperText isError>Sync paused: storage is full.</HelperText>
    </Stack>
  );
}
