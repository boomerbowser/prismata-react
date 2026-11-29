'use client';
/* Demo: Caption under and over an image. */
import { Caption, Image, SimpleGrid } from '@prismata/react';

export default function Figure() {
  return (
    <SimpleGrid minCellWidth="240px" gap="md">
      <Caption caption="The harbour at dawn, before the boats go out.">
        <Image src="/demo/moored-boat.jpg" alt="A moored boat on still water" ratio={3 / 2} />
      </Caption>
      <Caption caption="Low tide on the north shore." overlaid>
        <Image src="/demo/rocky-shore.jpg" alt="A rocky shore at low tide" ratio={3 / 2} />
      </Caption>
    </SimpleGrid>
  );
}
