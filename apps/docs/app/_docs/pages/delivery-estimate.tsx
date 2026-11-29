import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'When something will arrive, as a date.',
  imports: ['DeliveryEstimate'],
  choose: { prefer: 'Use a delivery estimate on product pages and at checkout.', instead: [{ id: 'timeline', when: 'the order is on its way.' }] },
  examples: [{ id: 'arrives', title: 'A date, and loading', file: 'delivery-estimate/Arrives.tsx', align: 'start',
    body: <>Always an absolute date, with a relative phrase beside it if you like; “in 4 days” alone goes stale.</> }],
  props: 'DeliveryEstimate',
  a11y: { roles: 'Text with a time element.', keys: [], notes: [] },
  motion: [],
  related: ['shipping-selector', 'order-summary'],
};

export default doc;
