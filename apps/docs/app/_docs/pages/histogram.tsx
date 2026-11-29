import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Counts how many values fall in each range.',
  imports: ['Histogram'],
  choose: { prefer: 'Use a histogram to show the shape of one distribution.', instead: [{ id: 'box-plot', when: 'several distributions are compared.' }] },
  examples: [{ id: 'basic', title: 'Order values', file: 'histogram/Basic.tsx', align: 'start',
    body: <>It bins the raw values for you; <code className="inline">formatBin</code> words each range.</> }],
  props: 'Histogram',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [{ recipe: 'mark-in', marks: 'Marks grow from their baseline when the chart first appears, critically damped so no bar shows a value it does not have.', live: 'histogram/Basic.tsx' }],
  related: ['box-plot', 'bar-chart'],
};

export default doc;
