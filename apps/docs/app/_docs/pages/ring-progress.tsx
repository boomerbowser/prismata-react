import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Progress drawn as a ring, with an optional centre label.',
  imports: ['RingProgress'],
  choose: { prefer: 'Use a ring where a square space suits better than a bar.', instead: [{ id: 'progress', when: 'there is room for a bar.' }, { id: 'gauge', when: 'it is a measurement on a scale.' }] },
  examples: [{ id: 'storage', title: 'Determinate and indeterminate', file: 'ring-progress/Storage.tsx' }],
  props: 'RingProgress',
  a11y: { roles: 'The same progressbar semantics as Progress; it is not a dial.', keys: [], notes: ['The centre label is drawn as text and is never the only way the value is given.'] },
  motion: [],
  related: ['progress', 'semi-circle-progress', 'gauge'],
};

export default doc;
