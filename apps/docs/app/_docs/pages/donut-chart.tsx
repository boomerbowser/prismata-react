import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A pie with a hole for a total or label.',
  imports: ['DonutChart'],
  choose: { prefer: 'Use a donut when the centre should say the total.', instead: [{ id: 'pie-chart', when: 'there is nothing to put in the centre.' }] },
  examples: [{ id: 'basic', title: 'With a total', file: 'donut-chart/Basic.tsx', align: 'start' }],
  props: 'DonutChart',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [{ recipe: 'mark-in', marks: 'Marks grow from their baseline when the chart first appears, critically damped so no bar shows a value it does not have.', live: 'donut-chart/Basic.tsx' }],
  related: ['pie-chart', 'ring-progress'],
};

export default doc;
