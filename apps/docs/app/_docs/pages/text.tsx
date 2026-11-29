import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Body text at Prismata’s steps, tones and weights.',
  imports: ['Text'],
  choose: { prefer: 'Use Text for paragraphs and labels outside a component’s own text.', instead: [{ id: 'prose', when: 'it is long-form authored content.' }, { id: 'title', when: 'it is a heading.' }] },
  examples: [{ id: 'tones', title: 'Steps, tones and weights', file: 'text/Tones.tsx', align: 'start',
    body: <><code className="inline">tabular</code> aligns figures; <code className="inline">measure</code> caps the line length for reading; <code className="inline">as</code> picks the element.</> }],
  props: 'Text',
  a11y: { roles: 'The element in as, a p by default.', keys: [], notes: ['Truncated text keeps its full value in the accessibility tree.'] },
  motion: [],
  related: ['title', 'prose', 'truncate'],
};

export default doc;
