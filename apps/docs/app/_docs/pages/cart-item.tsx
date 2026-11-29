import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One line in a cart: the product, its quantity and subtotal, and removal.',
  imports: ['CartItem'],
  choose: { prefer: 'Use cart items in a cart page or drawer.', instead: [{ id: 'product-card', when: 'it is in a catalogue.' }] },
  examples: [{ id: 'line', title: 'A line', file: 'cart-item/Line.tsx', align: 'start',
    body: <>A quantity change announces the new subtotal. Removal is announced, and with <code className="inline">returnFocusTo</code> focus goes somewhere sensible.</> }],
  props: 'CartItem',
  a11y: { roles: 'An article holding a quantity stepper and a named remove button.', keys: [[['Tab'], 'Reaches the quantity and remove controls']], notes: [] },
  motion: [],
  related: ['cart-summary', 'quantity-stepper', 'cart-drawer'],
};

export default doc;
