import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Ordered steps, each saying in words whether it is done, current, upcoming or failed.',
  imports: ['Stepper'],
  choose: {
    prefer: 'Use a stepper for a process people complete in order: checkout, setup, an application.',
    instead: [{ id: 'tabs', when: 'the sections can be visited in any order.' }, { id: 'progress', when: 'only the fraction done matters.' }],
  },
  examples: [
    { id: 'checkout', title: 'Horizontal', file: 'stepper/Checkout.tsx', align: 'stretch' },
    { id: 'vertical', title: 'Vertical, navigable, with an error', file: 'stepper/Vertical.tsx', align: 'start',
      body: <>With <code className="inline">onNavigate</code> the steps become buttons. Without it they are not focusable, because there is nowhere to go.</> },
  ],
  props: 'Stepper',
  a11y: { roles: 'An ordered list. The current step has aria-current="step". Each step says its position, label and state in words.', keys: [[['Tab'], 'Moves between navigable steps'], [['Enter', 'Space'], 'Goes to the step']],
    notes: ['State is never carried by colour alone.', 'A disabled step is not a control.'] },
  motion: [{ recipe: 'selection', marks: 'The current step’s mark settles in when it changes.', live: 'stepper/Checkout.tsx' }],
  related: ['breadcrumbs', 'progress', 'tabs', 'checkout-steps'],
};

export default doc;
