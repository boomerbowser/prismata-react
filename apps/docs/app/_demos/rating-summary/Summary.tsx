'use client';
/* Demo: Rating summary. */
import { RatingSummary } from '@prismata/react';

export default function Summary() {
  return <RatingSummary average={4.6} count={128} distribution={[2, 3, 8, 25, 90]} />;
}
