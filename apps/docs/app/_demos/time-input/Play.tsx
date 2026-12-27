'use client';
/* Demo: one time input, for the page's live controls. */
import { TimeInput } from '@prismata/react';

export default function Play() {
  return <TimeInput label="Starts at" hourCycle={24} />;
}
