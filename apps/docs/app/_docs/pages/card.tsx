import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A Haze surface that holds one piece of content.',
  imports: ['Card'],
  choose: { prefer: 'Use a card for one self-contained item among several: a report, a product, a person.', instead: [{ id: 'stat-card', when: 'it shows one figure.' }, { id: 'list', when: 'the items are rows of a list.' }] },
  examples: [{ id: 'content', title: 'Named content', file: 'card/Content.tsx',
    body: <>It is a plain div until it is named, then a region. A card is content or one big button, never both; and never a card inside a card.</> }],
  props: 'Card',
  a11y: { roles: 'A plain div; a region when aria-label or aria-labelledby names it.', keys: [], notes: ['Name a card only when it is a landmark worth reaching; many named cards make a crowded landmark list.'] },
  motion: [],
  related: ['stat-card', 'list', 'product-card'],
};

export default doc;
