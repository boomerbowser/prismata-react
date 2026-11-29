'use client';
/* Demo: Lightbox for one image. */
import { useState } from 'react';
import { Button, Image, Lightbox } from '@prismata/react';

export default function Open() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>View the hill town</Button>
      <Lightbox isOpen={open} onOpenChange={setOpen} label="A white hill town over the sea" caption="Photograph by Margaret Barley on Unsplash.">
        <Image src="/demo/hill-town.jpg" alt="A white hill town over the sea" ratio={3 / 2} />
      </Lightbox>
    </>
  );
}
