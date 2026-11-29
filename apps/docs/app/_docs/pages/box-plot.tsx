import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shows the spread of values: quartiles, median and outliers.',
  imports: ['BoxPlot'],
  choose: { prefer: 'Use a box plot to compare distributions.', instead: [{ id: 'histogram', when: 'one distribution is shown in detail.' }] },
  examples: [{ id: 'basic', title: 'Response times', file: 'box-plot/Basic.tsx', align: 'start',
    body: <>You compute the five figures; the chart draws them.</> }],
  props: 'BoxPlot',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [],
  related: ['histogram', 'candlestick-chart'],
};

export default doc;
