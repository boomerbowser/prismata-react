'use client';
/* Demo: Image with a reserved ratio and a fallback. */
import { Image, SimpleGrid } from '@prismata/react';

export default function Photo() {
  return (
    <SimpleGrid minCellWidth="220px" gap="md">
      <Image src="/demo/lighthouse.jpg" alt="A lighthouse above the rocks" ratio={3 / 2} />
      <Image src="/demo/missing.jpg" alt="A pier on a grey morning" ratio={3 / 2} fallback="The photograph could not be loaded." />
    </SimpleGrid>
  );
}
