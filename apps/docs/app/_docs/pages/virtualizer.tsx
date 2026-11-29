import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Renders only the rows in view of a very long collection.',
  imports: ['Virtualizer', 'ListLayout'],
  choose: { prefer: 'Use the virtualizer for collections of thousands of items.', instead: [{ id: 'pagination', when: 'pages suit the task better.' }, { id: 'scroll-area', when: 'there are only dozens.' }] },
  examples: [{ id: 'rows', title: 'Two thousand rows', file: 'virtualizer/Rows.tsx', align: 'start',
    body: <>React Aria’s Virtualizer, re-exported with its layouts. It wraps a React Aria collection such as a ListBox, imported here from react-aria-components.</> }],
  props: 'Virtualizer',
  a11y: { roles: 'The collection keeps its own role; aria-setsize and aria-posinset stay correct.', keys: [[['↑', '↓'], 'Moves through rows, rendering them as needed']], notes: ['A focused row is never dropped when it scrolls out and recycles.'] },
  motion: [],
  related: ['scroll-area', 'list', 'data-table'],
};

export default doc;
