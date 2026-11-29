'use client';
/* Demo: Colour area with a hue slider. */
import { useState } from 'react';
import { ColorArea, ColorSlider, Stack, Text } from '@prismata/react';

export default function Picker() {
  const [color, setColor] = useState('hsb(265, 76%, 94%)');
  return (
    <Stack gap="md" align="start">
      <ColorArea value={color} onChange={(c) => setColor(c.toString('hsb'))} />
      <ColorSlider channel="hue" value={color} onChange={(c) => setColor(c.toString('hsb'))} />
      <Text>{color}</Text>
    </Stack>
  );
}
