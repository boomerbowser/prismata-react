'use client';
/* Demo: Floating action, icon only. Its label stays its name. */
import { FloatingAction } from '@prismata/react';

const plus = (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
);

export default function Compact() {
  return (
    <FloatingAction label="New document" icon={plus} />
  );
}
