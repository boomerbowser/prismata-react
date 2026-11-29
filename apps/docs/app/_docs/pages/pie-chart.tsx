import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shows the parts of one whole.',
  imports: ['PieChart'],
  choose: { prefer: 'Use a pie for a few parts of one whole, when their share is the point.', instead: [{ id: 'bar-chart', when: 'there are more than five parts, or they are compared with each other.' }, { id: 'donut-chart', when: 'the centre holds a total.' }] },
  examples: [{ id: 'basic', title: 'Four sources', file: 'pie-chart/Basic.tsx', align: 'start' }],
  props: 'PieChart',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [{ recipe: 'mark-in', marks: 'Marks grow from their baseline when the chart first appears, critically damped so no bar shows a value it does not have.', live: 'pie-chart/Basic.tsx' }],
  related: ['donut-chart', 'meter-group', 'bar-chart'],
};

export default doc;
