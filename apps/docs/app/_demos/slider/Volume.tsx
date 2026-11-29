'use client';
/* Demo: Slider with a formatted value. */
import { Slider } from '@prismata/react';

export default function Volume() {
  return (
    <Slider
      label="Opacity"
      defaultValue={0.6}
      minValue={0}
      maxValue={1}
      step={0.05}
      formatOptions={{ style: 'percent' }}
    />
  );
}
