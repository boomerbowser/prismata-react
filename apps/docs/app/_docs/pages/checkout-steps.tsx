import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The steps of a checkout, with the current one marked.',
  imports: ['CheckoutSteps'],
  choose: { prefer: 'Use checkout steps at the top of a multi-page checkout.', instead: [{ id: 'stepper', when: 'it is not a checkout.' }] },
  examples: [{ id: 'flow', title: 'At payment', file: 'checkout-steps/Flow.tsx',
    body: <>A Stepper with checkout’s meaning: here a check mark means validated, not selected.</> }],
  props: 'CheckoutSteps',
  a11y: { roles: 'An ordered list; the current step has aria-current="step"; completion is said in words.', keys: [], notes: [] },
  motion: [],
  related: ['stepper', 'checkout-block'],
};

export default doc;
