'use client';
/* Demo: Range slider for a price span. */
import { RangeSlider } from '@prismata/react';

export default function Price() {
  return (
    <RangeSlider
      label="Price"
      defaultValue={[40, 160]}
      minValue={0}
      maxValue={250}
      step={5}
      formatOptions={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
    />
  );
}
