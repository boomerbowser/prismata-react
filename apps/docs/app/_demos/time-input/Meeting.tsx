'use client';
/* Demo: Time input. */
import { Stack, TimeInput } from '@prismata/react';

export default function Meeting() {
  return (
    <Stack gap="md">
      <TimeInput label="Starts at" hourCycle={24} />
      <TimeInput label="Ends at" hourCycle={24} granularity="second" />
    </Stack>
  );
}
