'use client';
/* Demo: one caption, for the page's live controls. */
import { Caption, Image } from '@prismata/react';

export default function Play() {
  return (
    <Caption caption="The harbour at dawn, before the boats go out.">
      <Image src="/demo/moored-boat.jpg" alt="A moored boat on still water" ratio={3 / 2} />
    </Caption>
  );
}
