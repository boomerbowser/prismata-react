'use client';
/* Demo: Marquee. This site moves nothing until the reader asks, so the strip
   mounts when Play is pressed. */
import { useState } from 'react';
import { Button, Group, Marquee, Stack, Text } from '@prismata/react';

const items = ['Guides', 'Generated props', 'Framed previews', 'Per-page demos', 'Brand palettes'];

export default function Partners() {
  const [playing, setPlaying] = useState(false);
  return (
    <Stack gap="md" align="start">
      <Button onPress={() => setPlaying((was) => !was)}>{playing ? 'Stop' : 'Play'}</Button>
      {playing ? (
        <Marquee label="Release highlights" speed={40}>
          <Group gap="xl">{items.map((t) => <Text key={t}>{t}</Text>)}</Group>
        </Marquee>
      ) : (
        <Group gap="xl">{items.map((t) => <Text key={t}>{t}</Text>)}</Group>
      )}
    </Stack>
  );
}
