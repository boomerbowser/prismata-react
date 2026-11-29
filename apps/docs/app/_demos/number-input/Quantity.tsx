'use client';
/* Demo: Number input with bounds and a step. */
import { NumberInput } from '@prismata/react';

export default function Quantity() {
  return <NumberInput label="Seats" defaultValue={5} minValue={1} maxValue={50} step={1} />;
}
