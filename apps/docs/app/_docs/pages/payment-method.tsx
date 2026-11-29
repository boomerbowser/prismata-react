import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Chooses a stored card, or a new one through your payment provider.',
  imports: ['PaymentMethod'],
  choose: { prefer: 'Use the payment method selector at checkout.', instead: [{ id: 'radio-group', when: 'it is not payment.' }] },
  examples: [{ id: 'choose', title: 'Stored cards', file: 'payment-method/Choose.tsx', align: 'start',
    body: <>Card fields are never reimplemented: <code className="inline">provider</code> holds your provider’s element, shown when “A different card” is chosen.</> }],
  props: 'PaymentMethod',
  a11y: { roles: 'A radio group; an unavailable method stays visible and says why.', keys: [[['↑', '↓'], 'Moves between methods'], [['Tab'], 'Enters and leaves the group']], notes: [] },
  motion: [],
  related: ['address-form', 'checkout-block'],
};

export default doc;
