import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shows a hierarchy as nested rectangles sized by value.',
  imports: ['Treemap'],
  choose: { prefer: 'Use a treemap for a hierarchy where the size of each part matters.', instead: [{ id: 'sankey', when: 'the parts flow from one to another.' }, { id: 'tree-view', when: 'people browse the hierarchy.' }] },
  examples: [{ id: 'basic', title: 'Budget', file: 'treemap/Basic.tsx', align: 'start' }],
  props: 'Treemap',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [],
  related: ['sankey', 'pie-chart'],
};

export default doc;
