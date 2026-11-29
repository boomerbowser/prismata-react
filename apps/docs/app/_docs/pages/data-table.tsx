import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A grid of rows people select, sort and resize.',
  imports: ['DataTable'],
  choose: { prefer: 'Use a data table when people act on rows: select several, sort, resize columns.', instead: [{ id: 'table', when: 'the data is only read.' }, { id: 'data-view', when: 'the rows switch between table and cards.' }] },
  examples: [{ id: 'selectable', title: 'Selection and sorting', file: 'data-table/Selectable.tsx', align: 'start',
    body: <>Each row’s <code className="inline">name</code> names its checkbox. <code className="inline">resizable</code> adds a named resizer slider to columns that ask for one. A changed row takes a brief highlight, paired with the change itself.</> }],
  props: 'DataTable',
  a11y: { roles: 'A grid from React Aria’s Table, where the static Table is a document. Selection is real checkboxes named after their rows.', keys: [[['↑', '↓', '←', '→'], 'Moves between cells'], [['Space'], 'Selects the row'], [['Enter'], 'Sorts from a sortable header'], [['Tab'], 'Leaves the grid']], notes: ['Select-all shows partial when only some rows are selected; there is none in single selection.', 'aria-sort is on the sorted header and no other.'] },
  motion: [],
  related: ['table', 'data-view', 'resizable-table', 'action-bar'],
};

export default doc;
