import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A quantity, typed or stepped one at a time.',
  imports: ['QuantityStepper'],
  choose: { prefer: 'Use a quantity stepper in a cart or on a product.', instead: [{ id: 'number-input', when: 'it is any other number.' }] },
  examples: [{ id: 'cart', title: 'One to five', file: 'quantity-stepper/Cart.tsx',
    body: <>At a bound it says so, through <code className="inline">atMin</code> and <code className="inline">atMax</code>.</> }],
  props: 'QuantityStepper',
  a11y: { roles: 'A typable numeric field with buttons named “One fewer” and “One more”. Not role spinbutton, which VoiceOver cannot focus.', keys: [[['↑', '↓'], 'Steps by one'], [['Tab'], 'Moves between the field and its buttons']], notes: [] },
  motion: [],
  related: ['number-input', 'cart-item'],
};

export default doc;
