'use client';
/* Demo: Angle slider that wraps at 360 degrees. */
import { AngleSlider } from '@prismata/react';

export default function Direction() {
  return <AngleSlider label="Gradient angle" defaultValue={135} step={5} />;
}
