'use client';
/* Demo: Split button. The menu it opens is the product's. */
import { useState } from 'react';
import { SplitButton } from '@prismata/react';

export default function Save() {
  const [open, setOpen] = useState(false);
  return (
    <SplitButton menuLabel="More save options" isOpen={open} onToggleMenu={() => setOpen((was) => !was)}>
      Save
    </SplitButton>
  );
}
