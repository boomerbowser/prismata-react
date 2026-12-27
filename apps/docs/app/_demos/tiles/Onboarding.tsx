'use client';
/* The Blocks index's picture of OnboardingBlock, at its second step. */
import { OnboardingBlock } from '@prismata/react/blocks';

const nothing = () => {};

export default function Onboarding() {
  return (
    <OnboardingBlock
      state="active" step={1} onStepChange={nothing} onComplete={nothing} onSkip={nothing}
      steps={[
        { id: 'a', title: 'Welcome to Reports', children: 'Everything your team publishes, in one place.' },
        { id: 'b', title: 'Create a report', children: 'Start from a template or a blank page.' },
        { id: 'c', title: 'Share it', children: 'Invite people, or send a link.' },
      ]}
    />
  );
}
