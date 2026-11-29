'use client';
/* Demo: Wishlist button. */
import { useState } from 'react';
import { Group, WishlistButton } from '@prismata/react';

export default function Save() {
  const [saved, setSaved] = useState(false);
  const [other, setOther] = useState(true);
  return (
    <Group gap="sm" align="center">
      <WishlistButton item="Lighthouse print" isSaved={saved} onChange={setSaved} />
      <WishlistButton item="Pier print" isSaved={other} onChange={setOther} iconOnly />
    </Group>
  );
}
