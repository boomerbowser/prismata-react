'use client';
/* Demo: one image, for the page's live controls. */
import { Image } from '@prismata/react';

export default function Play() {
  return <Image src="/demo/lighthouse.jpg" alt="A lighthouse above the rocks" ratio={3 / 2} width={360} />;
}
