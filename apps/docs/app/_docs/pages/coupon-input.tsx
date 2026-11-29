import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A discount code: typed, applied, and removable once applied.',
  imports: ['CouponInput'],
  choose: { prefer: 'Use a coupon input in the cart or at checkout.', instead: [{ id: 'text-input', when: 'it is any other code.' }] },
  examples: [{ id: 'code', title: 'Try SPRING', file: 'coupon-input/Code.tsx', align: 'start',
    body: <>You check the code; the input shows applying, applied and failed. Success and failure are both announced.</> }],
  props: 'CouponInput',
  a11y: { roles: 'A labelled field with an Apply button; an applied code has a named remove button.', keys: [[['Enter'], 'Applies the code']], notes: [] },
  motion: [],
  related: ['cart-summary', 'text-input'],
};

export default doc;
