'use client';
/* Demo: PIN input that reports when complete. */
import { useState } from 'react';
import { PinInput, Stack, Text } from '@prismata/react';

export default function Code() {
  const [done, setDone] = useState('');
  return (
    <Stack gap="sm" align="start">
      <PinInput label="Verification code" description="Sent to your phone." length={6} onComplete={setDone} />
      <Text>{done ? `Checking ${done}…` : 'Paste or type the six digits.'}</Text>
    </Stack>
  );
}
