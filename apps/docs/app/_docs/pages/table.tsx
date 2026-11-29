import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A real table for reading data, with optional sorting.',
  imports: ['Table'],
  choose: { prefer: 'Use a table to present data people read and compare.', instead: [{ id: 'data-table', when: 'people select, resize or act on rows.' }, { id: 'description-list', when: 'it is pairs of terms and values.' }] },
  examples: [{ id: 'sortable', title: 'Sortable column', file: 'table/Sortable.tsx', align: 'start',
    body: <>You sort the rows; the table says which column and which way. A new column starts ascending, then alternates.</> }],
  props: 'Table',
  a11y: { roles: 'A real table with a scope on every header. The sorted header carries aria-sort; its control is a button.', keys: [[['Tab'], 'Reaches the sort buttons and the scrolling region'], [['Enter', 'Space'], 'Sorts by the column']], notes: ['The scrolling shell is a named, focusable region.', 'A selected row is marked as data, not only by colour.'] },
  motion: [],
  related: ['data-table', 'description-list', 'resizable-table'],
};

export default doc;
