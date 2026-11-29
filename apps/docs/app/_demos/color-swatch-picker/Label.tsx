'use client';
/* Demo: Colour swatch picker. */
import { ColorSwatchPicker } from '@prismata/react';

export default function Label() {
  return (
    <ColorSwatchPicker
      label="Label colour"
      defaultValue="#2758E8"
      colors={[
        { value: '#7338EF', name: 'Violet' },
        { value: '#2758E8', name: 'Cobalt' },
        { value: '#007E97', name: 'Ion' },
        { value: '#C01993', name: 'Fuchsia' },
        { value: '#4669B2', name: 'Harbor' },
      ]}
    />
  );
}
