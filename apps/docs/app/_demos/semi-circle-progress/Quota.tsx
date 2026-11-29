'use client';
/* Demo: Semi-circle progress. */
import { SemiCircleProgress } from '@prismata/react';

export default function Quota() {
  return <SemiCircleProgress label="Monthly quota" value={6200} max={10000} valueLabel="6,200 of 10,000 requests" />;
}
