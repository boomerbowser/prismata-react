'use client';
/* Demo: Icon button variants. */
import { Group, IconButton } from '@prismata/react';

const star = (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.8 6.3 6.2.6-4.7 4.3 1.4 6.3L12 17.3 6.3 20.5l1.4-6.3L3 9.9l6.2-.6z" /></svg>
);

export default function Variants() {
  return (
    <Group gap="md" align="center">
      <IconButton label="Add to favourites" icon={star} />
      <IconButton label="Add to favourites" icon={star} variant="resin" />
      <IconButton label="Add to favourites" icon={star} variant="resin" circle />
    </Group>
  );
}
