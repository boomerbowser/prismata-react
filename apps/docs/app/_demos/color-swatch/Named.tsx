'use client';
/* Demo: Colour swatches, each carrying its name. */
import { ColorSwatch, Group } from '@prismata/react';

export default function Named() {
  return (
    <Group gap="sm">
      <ColorSwatch color="#7338EF" name="Prism violet" />
      <ColorSwatch color="#EF48C6" name="Orchid" />
      <ColorSwatch color="#52BDF3" name="Glow blue" />
    </Group>
  );
}
