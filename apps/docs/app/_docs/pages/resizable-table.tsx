import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A data table whose columns are all resizable unless they say otherwise.',
  imports: ['ResizableTable'],
  choose: { prefer: 'Use a resizable table when column contents vary in width and people need to see more of one.', instead: [{ id: 'data-table', when: 'only some columns resize; set it per column there.' }] },
  examples: [{ id: 'columns', title: 'Resizable columns', file: 'resizable-table/Columns.tsx', align: 'start' }],
  props: 'ResizableTable',
  a11y: { roles: 'A grid from React Aria whose resizers are real sliders announcing the width.', keys: [[['Enter'], 'Starts resizing from a header’s resizer'], [['←', '→'], 'Resizes the column'], [['Esc'], 'Ends resizing']], notes: [] },
  motion: [],
  related: ['data-table', 'table'],
};

export default doc;
