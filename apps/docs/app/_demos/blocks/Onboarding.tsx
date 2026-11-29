'use client';
/* Demo: OnboardingBlock. */
import { useState } from 'react';
import { Button, Stack, Text } from '@prismata/react';
import { OnboardingBlock, type OnboardingState } from '@prismata/react/blocks';

export default function Onboarding() {
  const [state, setState] = useState<OnboardingState>('at-rest');
  const [step, setStep] = useState(0);
  return (
    <Stack gap="md" align="start">
      <Button variant="primary" onPress={() => { setStep(0); setState('active'); }}>Take the tour</Button>
      <Text>{state === 'complete' ? 'Tour complete.' : state === 'skipped' ? 'Tour skipped.' : 'Three steps, about a minute.'}</Text>
      <OnboardingBlock
        state={state}
        step={step}
        onStepChange={setStep}
        onComplete={() => setState('complete')}
        onSkip={() => setState('skipped')}
        steps={[
          { id: 'a', title: 'Welcome to Reports', children: 'Everything your team publishes, in one place.' },
          { id: 'b', title: 'Create a report', children: 'Start from a template or a blank page.' },
          { id: 'c', title: 'Share it', children: 'Invite people, or send a link.' },
        ]}
      />
    </Stack>
  );
}
