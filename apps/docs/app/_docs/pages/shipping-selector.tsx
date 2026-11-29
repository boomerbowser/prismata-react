import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Chooses a delivery option, each with its price and estimate.',
  imports: ['ShippingSelector'],
  choose: { prefer: 'Use the shipping selector at checkout.', instead: [{ id: 'radio-group', when: 'it is not delivery.' }] },
  examples: [{ id: 'delivery', title: 'Three options', file: 'shipping-selector/Delivery.tsx', align: 'start' }],
  props: 'ShippingSelector',
  a11y: { roles: 'A radio group; each option states its price and estimate together.', keys: [[['↑', '↓'], 'Moves between options']], notes: ['An unavailable option stays visible and says why.'] },
  motion: [],
  related: ['delivery-estimate', 'payment-method'],
};

export default doc;
