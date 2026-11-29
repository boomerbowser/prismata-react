import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Wraps a short block so its lines are even, or so its last line is not a lone word.',
  imports: ['TextBalance'],
  choose: { prefer: 'Use balance for headlines and short centred text; pretty for paragraphs.', instead: [{ id: 'title', when: 'it is a heading; Title balances by default.' }] },
  examples: [{ id: 'headline', title: 'Balance and pretty', file: 'text-balance/Headline.tsx', align: 'start' }],
  props: 'TextBalance',
  a11y: { roles: 'Purely visual: the text is unchanged.', keys: [], notes: [] },
  motion: [],
  related: ['title', 'text'],
};

export default doc;
