'use client';
/* Demo: Carousel of photographs. */
import { Carousel, Image } from '@prismata/react';

const photos = [
  ['bay', 'A calm bay below a clear sky'],
  ['headland', 'A green headland over the sea'],
  ['moored-boat', 'A moored boat on still water'],
  ['rocky-shore', 'A rocky shore at low tide'],
];

export default function Coast() {
  return (
    <Carousel
      label="Coastline"
      slides={photos.map(([file, alt]) => ({
        id: file,
        label: alt,
        content: <Image src={`/demo/${file}.jpg`} alt={alt} ratio={3 / 2} />,
      }))}
    />
  );
}
