import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Compares several measures for a few items on one shape.',
  imports: ['RadarChart'],
  choose: { prefer: 'Use a radar chart to compare two or three items across several measures on the same scale.', instead: [{ id: 'bar-chart', when: 'precise comparison matters; bars are easier to read.' }] },
  examples: [{ id: 'basic', title: 'Two plans', file: 'radar-chart/Basic.tsx', align: 'start' }],
  props: 'RadarChart',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [{ recipe: 'mark-in', marks: 'Marks grow from their baseline when the chart first appears, critically damped so no bar shows a value it does not have.', live: 'radar-chart/Basic.tsx' }],
  related: ['bar-chart', 'compare-table'],
};

export default doc;
