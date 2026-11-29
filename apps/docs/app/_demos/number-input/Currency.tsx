'use client';
/* Demo: Number input formatted as currency. */
import { NumberInput } from '@prismata/react';

export default function Currency() {
  return (
    <NumberInput
      label="Monthly budget"
      defaultValue={1200}
      minValue={0}
      step={50}
      formatOptions={{ style: 'currency', currency: 'EUR' }}
    />
  );
}
