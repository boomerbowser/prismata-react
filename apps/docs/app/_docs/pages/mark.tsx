import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Marks a run of text as relevant, as a highlighter would.',
  imports: ['Mark'],
  choose: { prefer: 'Use Mark to point at a phrase in running text.', instead: [{ id: 'highlight', when: 'you mark matches of a search query.' }, { id: 'text', when: 'you mean emphasis; use strong or em.' }] },
  examples: [{ id: 'inline', title: 'In a sentence', file: 'mark/Inline.tsx' }],
  props: 'Mark',
  a11y: { roles: 'A real mark element.', keys: [], notes: ['Highlighting is never the only sign of a match; say it in words too where it matters.'] },
  motion: [],
  related: ['highlight', 'prose'],
};

export default doc;
