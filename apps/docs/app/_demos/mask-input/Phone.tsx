'use client';
/* Demo: Mask input that reports the raw value. */
import { useState } from 'react';
import { MaskInput, Stack, Text } from '@prismata/react';

export default function Phone() {
  const [raw, setRaw] = useState('');
  return (
    <Stack gap="sm" align="start">
      <MaskInput label="Card number" mask="0000 0000 0000 0000" onChange={setRaw} />
      <Text>Submitted value: {raw || 'nothing yet'}</Text>
    </Stack>
  );
}
