'use client';
/* Demo: Stepper, vertical, with an error and descriptions. */
import { Stepper } from '@prismata/react';

export default function Vertical() {
  return (
    <Stepper
      aria-label="Account setup"
      orientation="vertical"
      onNavigate={() => {}}
      steps={[
        { id: 'profile', label: 'Profile', description: 'Name and photo', state: 'complete' },
        { id: 'team', label: 'Team', description: 'Two invitations failed to send', state: 'error' },
        { id: 'billing', label: 'Billing', description: 'Plan and payment', state: 'current' },
        { id: 'done', label: 'Done', isDisabled: true },
      ]}
    />
  );
}
