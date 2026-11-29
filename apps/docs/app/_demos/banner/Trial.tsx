'use client';
/* Demo: Banner across the application. */
import { Banner, Button } from '@prismata/react';

export default function Trial() {
  return (
    <Banner status="attention" action={<Button variant="quiet">Choose a plan</Button>} onDismiss={() => {}} dismissLabel="Dismiss the trial notice">
      Your trial ends in 3 days.
    </Banner>
  );
}
