import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A range of prices, written as a sentence.',
  imports: ['PriceRange'],
  choose: { prefer: 'Use a price range for products with several prices: sizes, editions.', instead: [{ id: 'price', when: 'there is one price.' }] },
  examples: [{ id: 'range', title: 'Range and “from”', file: 'price-range/Range.tsx', align: 'start',
    body: <><code className="inline">sentence</code> and <code className="inline">fromSentence</code> word it for your language.</> }],
  props: 'PriceRange',
  a11y: { roles: 'Text that reads as a sentence, not two numbers and a dash.', keys: [], notes: [] },
  motion: [],
  related: ['price'],
};

export default doc;
