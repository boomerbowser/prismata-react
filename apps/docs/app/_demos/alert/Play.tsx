'use client';
/* Demo: one alert, for the page's live controls. */
import { Alert } from '@prismata/react';

export default function Play() {
  return (
    <Alert status="info" title="Maintenance on Sunday" dismissLabel="Dismiss the maintenance notice">
      Exports pause from 02:00 to 03:00 UTC.
    </Alert>
  );
}
