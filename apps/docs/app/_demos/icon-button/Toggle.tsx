'use client';
/* Demo: Icon button as a toggle. */
import { useState } from 'react';
import { IconButton } from '@prismata/react';

const star = (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.8 6.3 6.2.6-4.7 4.3 1.4 6.3L12 17.3 6.3 20.5l1.4-6.3L3 9.9l6.2-.6z" /></svg>
);

export default function Toggle() {
  const [starred, setStarred] = useState(false);
  return (
    <IconButton
      label="Favourite"
      icon={star}
      variant="resin"
      isSelected={starred}
      onPress={() => setStarred((was) => !was)}
    />
  );
}
