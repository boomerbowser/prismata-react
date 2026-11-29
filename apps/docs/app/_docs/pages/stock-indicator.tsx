import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Whether a product is available, in words.',
  imports: ['StockIndicator'],
  choose: { prefer: 'Use a stock indicator on product cards and pages.', instead: [{ id: 'status-badge', when: 'it is not stock.' }] },
  examples: [{ id: 'states', title: 'Four states', file: 'stock-indicator/States.tsx',
    body: <>Children replace the default words, for “Only 3 left”.</> }],
  props: 'StockIndicator',
  a11y: { roles: 'A status badge: the words carry the state.', keys: [], notes: [] },
  motion: [],
  related: ['status-badge', 'product-card'],
};

export default doc;
