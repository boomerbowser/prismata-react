import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A placed order: its reference, status and contents.',
  imports: ['OrderSummary'],
  choose: { prefer: 'Use an order summary in order history and confirmation pages.', instead: [{ id: 'cart-summary', when: 'the order is not placed yet.' }] },
  examples: [{ id: 'order', title: 'Shipped', file: 'order-summary/Order.tsx', align: 'start' }],
  props: 'OrderSummary',
  a11y: { roles: 'An article named by its reference. The status is a word, reinforced by colour.', keys: [], notes: [] },
  motion: [],
  related: ['cart-summary', 'timeline'],
};

export default doc;
