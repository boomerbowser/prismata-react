'use client';
/* Demo: Product gallery. */
import { Image, ProductGallery } from '@prismata/react';

const views = [['headland', 'The print, full view'], ['forest-coast', 'The print, detail'], ['bay', 'The print on a wall']];

export default function Print() {
  return (
    <ProductGallery
      label="Headland print"
      media={views.map(([f, alt]) => ({ id: f, alt, thumbnail: <Image src={`/demo/${f}.jpg`} alt="" ratio={1} />, full: <Image src={`/demo/${f}.jpg`} alt={alt} ratio={4 / 3} /> }))}
    />
  );
}
