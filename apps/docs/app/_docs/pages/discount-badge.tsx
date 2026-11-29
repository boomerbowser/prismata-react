import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A reduction, stated as what it was and what it is.',
  imports: ['DiscountBadge'],
  choose: { prefer: 'Use a discount badge beside a reduced price.', instead: [{ id: 'badge', when: 'it is a count.' }] },
  examples: [{ id: 'sale', title: 'Percentage and amount', file: 'discount-badge/Sale.tsx',
    body: <>It computes the reduction from the two prices, so the badge cannot claim more than the prices show.</> }],
  props: 'DiscountBadge',
  a11y: { roles: 'Text that states the from and to, not only a percentage.', keys: [], notes: [] },
  motion: [],
  related: ['price', 'product-card'],
};

export default doc;
