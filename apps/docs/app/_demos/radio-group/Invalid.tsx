'use client';
/* Demo: a required group with its message. */
import { Radio, RadioGroup } from '@prismata/react';

export default function Invalid() {
  return (
    <RadioGroup
      label="Seat"
      description="You can change it until check-in closes."
      errorMessage="Choose a seat to continue."
      isInvalid
      isRequired
    >
      <Radio value="window">Window</Radio>
      <Radio value="aisle">Aisle</Radio>
    </RadioGroup>
  );
}
