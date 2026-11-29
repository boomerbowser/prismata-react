'use client';
/* Demo: a toggle button. isSelected adds aria-pressed; leave it out for an action. */
import { useState } from 'react';
import { Button } from '@prismata/react';

export default function Toggle() {
  const [pinned, setPinned] = useState(false);
  return (
    <Button isSelected={pinned} onPress={() => setPinned(!pinned)}>
      {pinned ? 'Pinned' : 'Pin to sidebar'}
    </Button>
  );
}
