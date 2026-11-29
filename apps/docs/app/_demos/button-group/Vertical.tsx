'use client';
/* Demo: Vertical button group of icon buttons. */
import { ButtonGroup, IconButton } from '@prismata/react';

const bold = (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h6a4 4 0 010 8H7zM7 13h7a4 4 0 010 8H7z" /></svg>
);
const star = (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.8 6.3 6.2.6-4.7 4.3 1.4 6.3L12 17.3 6.3 20.5l1.4-6.3L3 9.9l6.2-.6z" /></svg>
);

export default function Vertical() {
  return (
    <ButtonGroup label="Formatting" orientation="vertical">
      <IconButton label="Bold" icon={bold} />
      <IconButton label="Add to favourites" icon={star} />
    </ButtonGroup>
  );
}
