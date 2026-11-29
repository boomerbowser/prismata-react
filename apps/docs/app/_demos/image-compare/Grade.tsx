'use client';
/* Demo: Image compare, colour against greyscale. */
import { ImageCompare } from '@prismata/react';

export default function Grade() {
  return (
    <ImageCompare
      label="Colour grade"
      ratio={3 / 2}
      before={{ src: '/demo/hill-town-grey.jpg', alt: 'The hill town in greyscale' }}
      after={{ src: '/demo/hill-town.jpg', alt: 'The hill town in colour' }}
    />
  );
}
