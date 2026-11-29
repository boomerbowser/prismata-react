'use client';
/* Demo: Floating action. It is fixed to the viewport. */
import { FloatingAction } from '@prismata/react';

const plus = (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
);

export default function Extended() {
  return (
    <FloatingAction label="New document" icon={plus} isExtended />
  );
}
