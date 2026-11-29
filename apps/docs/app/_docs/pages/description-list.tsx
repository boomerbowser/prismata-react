import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Terms and their values, kept together.',
  imports: ['DescriptionList'],
  choose: { prefer: 'Use a description list for properties of one thing: account details, an order summary.', instead: [{ id: 'table', when: 'there are several things to compare.' }] },
  examples: [{ id: 'account', title: 'Account details', file: 'description-list/Account.tsx', align: 'start',
    body: <><code className="inline">stacked</code> puts each value under its term, for narrow columns.</> }],
  props: 'DescriptionList',
  a11y: { roles: 'A real dl, with each dt and dd pair in one wrapper.', keys: [], notes: [] },
  motion: [],
  related: ['table', 'list', 'order-summary'],
};

export default doc;
