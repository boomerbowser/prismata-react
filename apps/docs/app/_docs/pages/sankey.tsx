import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shows quantities flowing between stages.',
  imports: ['Sankey'],
  choose: { prefer: 'Use a sankey for how a quantity splits and joins between stages.', instead: [{ id: 'funnel-chart', when: 'it is one path with drop-off.' }] },
  examples: [{ id: 'basic', title: 'Visitor flows', file: 'sankey/Basic.tsx', align: 'start' }],
  props: 'Sankey',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [],
  related: ['funnel-chart', 'treemap'],
};

export default doc;
