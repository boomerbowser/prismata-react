'use client';
/* Demo: Colour sliders for hue and alpha. */
import { useState } from 'react';
import { ColorSlider, Stack } from '@prismata/react';

export default function Channels() {
  const [color, setColor] = useState('hsla(190, 80%, 45%, 0.8)');
  return (
    <Stack gap="md">
      <ColorSlider channel="hue" value={color} onChange={(c) => setColor(c.toString('hsla'))} />
      <ColorSlider channel="alpha" value={color} onChange={(c) => setColor(c.toString('hsla'))} />
    </Stack>
  );
}
