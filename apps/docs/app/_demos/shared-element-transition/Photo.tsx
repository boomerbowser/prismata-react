'use client';
/* Demo: One photograph carried from a thumbnail to a detail view. */
import { useState } from 'react';
import { Button, SharedElement, SharedElementReveal, Stack, Title } from '@prismata/react';

const picture = {
  backgroundImage: 'url(/demo/moored-boat.jpg)',
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  borderRadius: 'var(--pr-radius)',
};

export default function Photo() {
  const [open, setOpen] = useState(false);
  return (
    <Stack gap="md" align="start">
      {open ? (
        <section aria-labelledby="boat-heading">
          <SharedElementReveal><Title id="boat-heading" level={2}>A moored boat on still water</Title></SharedElementReveal>
          <SharedElement id="boat" role="img" aria-label="A moored boat on still water" style={{ ...picture, inlineSize: 400, blockSize: 225 }} />
        </section>
      ) : (
        <SharedElement id="boat" role="img" aria-label="A moored boat on still water" style={{ ...picture, inlineSize: 120, blockSize: 68 }} />
      )}
      <Button onPress={() => setOpen((was) => !was)}>{open ? 'Back' : 'Open the photograph'}</Button>
    </Stack>
  );
}
