import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Products side by side, with differences stated in words.',
  imports: ['CompareTable'],
  choose: { prefer: 'Use a compare table for two to four products or plans.', instead: [{ id: 'table', when: 'it is not a comparison.' }] },
  examples: [{ id: 'plans', title: 'Two plans', file: 'compare-table/Plans.tsx', align: 'start',
    body: <>Rows where the values differ say so, so a reader does not have to compare every cell.</> }],
  props: 'CompareTable',
  a11y: { roles: 'A real table with row and column headers.', keys: [], notes: [] },
  motion: [],
  related: ['table', 'pricing-block'],
};

export default doc;
