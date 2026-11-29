import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The title of a work, set as a citation.',
  imports: ['Cite'],
  choose: { prefer: 'Use Cite to name a book, standard or article in text.', instead: [{ id: 'blockquote', when: 'you quote from it.' }] },
  examples: [{ id: 'work', title: 'In a sentence', file: 'cite/Work.tsx' }],
  props: 'Cite',
  a11y: { roles: 'A real cite element.', keys: [], notes: [] },
  motion: [],
  related: ['blockquote', 'prose'],
};

export default doc;
