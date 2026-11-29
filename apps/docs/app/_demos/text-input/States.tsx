'use client';
/* Demo: Disabled and read-only text inputs. */
import { Stack, TextInput } from '@prismata/react';

export default function States() {
  return (
    <Stack gap="md">
      <TextInput label="Workspace" defaultValue="Meridian" isDisabled />
      <TextInput label="Account ID" defaultValue="acct_4821" isReadOnly />
    </Stack>
  );
}
