'use client';
/* Demo: Switches that take effect at once. */
import { Stack, Switch } from '@prismata/react';

export default function Settings() {
  return (
    <Stack gap="sm" align="start">
      <Switch defaultSelected>Dark mode follows the system</Switch>
      <Switch>Reduce motion</Switch>
      <Switch isDisabled>Beta features</Switch>
    </Stack>
  );
}
