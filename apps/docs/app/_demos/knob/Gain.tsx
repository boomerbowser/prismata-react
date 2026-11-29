'use client';
/* Demo: Knob with ends. */
import { Knob } from '@prismata/react';

export default function Gain() {
  return <Knob label="Gain" minValue={0} maxValue={100} defaultValue={40} formatValue={(v) => `${v}%`} />;
}
