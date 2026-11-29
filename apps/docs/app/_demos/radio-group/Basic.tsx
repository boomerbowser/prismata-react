'use client';
/* Demo: a radio group. The group owns the value and the label. */
import { Radio, RadioGroup } from '@prismata/react';

export default function Basic() {
  return (
    <RadioGroup label="Delivery" defaultValue="standard">
      <Radio value="standard">Standard, 3 to 5 days</Radio>
      <Radio value="express">Express, next working day</Radio>
      <Radio value="collect">Collect from a locker</Radio>
    </RadioGroup>
  );
}
