'use client';
/* Demo: Fieldset grouping related fields. */
import { Fieldset, Stack, TextInput } from '@prismata/react';

export default function Address() {
  return (
    <Fieldset legend="Billing address" description="As it appears on your card statement." panelled>
      <Stack gap="md">
        <TextInput label="Street" />
        <TextInput label="City" />
        <TextInput label="Postcode" />
      </Stack>
    </Fieldset>
  );
}
