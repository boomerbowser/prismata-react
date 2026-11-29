import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'An amount of money in the reader’s locale, with its currency.',
  imports: ['Price'],
  choose: { prefer: 'Use Price for every amount of money.', instead: [{ id: 'price-range', when: 'it is from one amount to another.' }, { id: 'number-formatter', when: 'it is not money.' }] },
  examples: [{ id: 'prices', title: 'Three currencies', file: 'price/Prices.tsx', align: 'start',
    body: <>A price is a Money value, an amount and an ISO currency, never a bare number.</> }],
  props: 'Price',
  a11y: { roles: 'Text: the formatted amount is the content.', keys: [], notes: ['The currency is stated, not implied by a symbol alone, where symbols are ambiguous.'] },
  motion: [],
  related: ['price-range', 'discount-badge', 'number-formatter'],
};

export default doc;
