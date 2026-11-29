import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The lines of an order and its total.',
  imports: ['CartSummary'],
  choose: { prefer: 'Use a cart summary beside the cart and at checkout.', instead: [{ id: 'order-summary', when: 'the order is placed.' }, { id: 'description-list', when: 'it is not money.' }] },
  examples: [{ id: 'totals', title: 'With delivery and a discount', file: 'cart-summary/Totals.tsx', align: 'start',
    body: <>While <code className="inline">isUpdating</code> it says it is updating the total, rather than showing a stale one.</> }],
  props: 'CartSummary',
  a11y: { roles: 'A named description list, so each line is a labelled pair; the total is marked as such.', keys: [], notes: [] },
  motion: [],
  related: ['cart-item', 'order-summary', 'coupon-input'],
};

export default doc;
