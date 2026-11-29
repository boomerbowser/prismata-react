'use client';
/* Demo: Gallery that opens a viewer. */
import { Gallery, Image } from '@prismata/react';

const photos = [['bay', 'A calm bay'], ['lighthouse', 'A lighthouse'], ['pier', 'A pier'], ['headland', 'A headland']];

export default function Coast() {
  return (
    <Gallery
      label="Coast"
      items={photos.map(([f, alt]) => ({
        id: f,
        label: alt,
        thumbnail: <Image src={`/demo/${f}.jpg`} alt="" ratio={1} />,
        full: <Image src={`/demo/${f}.jpg`} alt={alt} ratio={3 / 2} />,
      }))}
    />
  );
}
