import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Says what was not found and offers a way on.',
  imports: ['NotFoundScreen'],
  choose: { prefer: 'Use a not-found screen for addresses that lead nowhere.', instead: [{ id: 'error-screen', when: 'something exists but failed.' }] },
  examples: [{ id: 'missing', title: 'A missing report', file: 'not-found-screen/Missing.tsx', frame: true, minHeight: 320,
    body: <><code className="inline">actions</code> is required: there is always somewhere to go.</> }],
  props: 'NotFoundScreen',
  a11y: { roles: 'A region with a heading at headingLevel.', keys: [], notes: [] },
  motion: [],
  related: ['error-screen', 'empty-screen'],
};

export default doc;
