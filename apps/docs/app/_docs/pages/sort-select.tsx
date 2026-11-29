import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Chooses the order of a list, and announces the new order.',
  imports: ['SortSelect'],
  choose: { prefer: 'Use a sort select above a list or results.', instead: [{ id: 'table', when: 'the list is a table; sort from its headers.' }] },
  examples: [{ id: 'order', title: 'Newest first', file: 'sort-select/Order.tsx', minHeight: 260, align: 'start' }],
  props: 'SortSelect',
  a11y: { roles: 'A Select; the current ordering is announced when it changes.', keys: [[['Enter', 'Space'], 'Opens the options'], [['↑', '↓'], 'Moves between orderings']], notes: [] },
  motion: [],
  related: ['select', 'filter-panel'],
};

export default doc;
