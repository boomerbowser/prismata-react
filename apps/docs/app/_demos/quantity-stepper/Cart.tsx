'use client';
/* Demo: Quantity stepper. */
import { QuantityStepper } from '@prismata/react';

export default function Cart() {
  return <QuantityStepper label="Quantity" defaultValue={1} minValue={1} maxValue={5} />;
}
