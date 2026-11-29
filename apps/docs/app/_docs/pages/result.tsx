import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The outcome of a task, stated in its heading.',
  imports: ['Result'],
  choose: { prefer: 'Use a result at the end of a flow: a payment, a submission, a failed import.', instead: [{ id: 'alert', when: 'the page continues around the message.' }, { id: 'error-screen', when: 'the whole screen failed.' }] },
  examples: [{ id: 'outcome', title: 'Success', file: 'result/Outcome.tsx',
    body: <>Outcomes are success, error, warning, info, not-found and unauthorised. Set <code className="inline">headingLevel</code> to fit the page.</> }],
  props: 'Result',
  a11y: { roles: 'A real heading states the outcome; the symbol and colour reinforce it.', keys: [], notes: [] },
  motion: [],
  related: ['alert', 'empty-state', 'error-screen'],
};

export default doc;
