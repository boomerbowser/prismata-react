'use client';
/* Demo: a horizontal group, for two or three short options. */
import { Radio, RadioGroup } from '@prismata/react';

export default function Horizontal() {
  return (
    <RadioGroup label="Billing" orientation="horizontal" defaultValue="yearly">
      <Radio value="monthly">Monthly</Radio>
      <Radio value="yearly">Yearly</Radio>
    </RadioGroup>
  );
}
