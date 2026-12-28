'use client';
/* Demo: Colour input. */
import { ColorInput } from '@prismata/react';

const COLORS = [{ value: '#6E5BFF' }, { value: '#00A3A3' }, { value: '#F25F5C' }];

export default function Brand() {
  return <ColorInput label="Brand colour" colors={COLORS} description="A hex value, or pick one." defaultValue="#6E5BFF" />;
}
