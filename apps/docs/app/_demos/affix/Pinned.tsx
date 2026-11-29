'use client';
/* Demo: Affix pins its content once it reaches the top. Scroll the page. */
import { useState } from 'react';
import { Affix, Button, Text } from '@prismata/react';

export default function Pinned() {
  const [pinned, setPinned] = useState(false);
  return (
    <>
      <Text>{pinned ? 'Pinned to the top of the window.' : 'In place. Scroll the page to pin it.'}</Text>
      <Affix offset={72} onChange={setPinned}>
        <Button variant="primary">Save changes</Button>
      </Affix>
    </>
  );
}
