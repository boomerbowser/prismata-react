'use client';
/* Demo: Digital clock, a time to the minute. */
import { DigitalClock } from '@prismata/react';

export default function Alarm() {
  return <DigitalClock label="Alarm" hourCycle={24} />;
}
