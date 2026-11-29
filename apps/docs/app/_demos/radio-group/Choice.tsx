'use client';
/* Motion specimen: the radio indicator, played on /components/radio-group. */
import { Radio, RadioGroup } from '@prismata/react';

export default function Choice() {
  return (
    <RadioGroup label="Size" orientation="horizontal" defaultValue="m">
      <Radio value="s">Small</Radio>
      <Radio value="m">Medium</Radio>
      <Radio value="l">Large</Radio>
    </RadioGroup>
  );
}
