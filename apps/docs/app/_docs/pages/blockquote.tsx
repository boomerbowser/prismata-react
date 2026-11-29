import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A quotation on Haze, with who said it and where.',
  imports: ['Blockquote'],
  choose: { prefer: 'Use a blockquote for a quotation set apart from the text.', instead: [{ id: 'cite', when: 'you only name a work inline.' }, { id: 'review', when: 'it is a customer review.' }] },
  examples: [{ id: 'quote', title: 'Attributed', file: 'blockquote/Quote.tsx', align: 'start' }],
  props: 'Blockquote',
  a11y: { roles: 'A real blockquote, with cite set from sourceUrl.', keys: [], notes: [] },
  motion: [],
  related: ['cite', 'prose'],
};

export default doc;
