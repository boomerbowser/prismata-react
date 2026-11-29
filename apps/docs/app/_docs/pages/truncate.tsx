import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Clamps text to a number of lines, with a control to read the rest.',
  imports: ['Truncate'],
  choose: { prefer: 'Use Truncate for long text in a fixed space: a review, a description.', instead: [{ id: 'spoiler', when: 'the content is not only text.' }, { id: 'text', when: 'one line with an ellipsis is enough (truncate prop).' }] },
  examples: [{ id: 'review', title: 'Three lines', file: 'truncate/Review.tsx', align: 'start' }],
  props: 'Truncate',
  a11y: { roles: 'The full text stays in the accessibility tree; the expander is a real button.', keys: [[['Enter', 'Space'], 'Reads more or less']], notes: [] },
  motion: [],
  related: ['spoiler', 'text'],
};

export default doc;
