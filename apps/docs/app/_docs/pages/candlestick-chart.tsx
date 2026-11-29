import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shows open, high, low and close for each period.',
  imports: ['CandlestickChart'],
  choose: { prefer: 'Use a candlestick chart for prices over periods.', instead: [{ id: 'line-chart', when: 'only the closing value matters.' }] },
  examples: [{ id: 'basic', title: 'Five days', file: 'candlestick-chart/Basic.tsx', align: 'start',
    body: <>A rising period and a falling one differ in fill as well as colour.</> }],
  props: 'CandlestickChart',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [],
  related: ['line-chart', 'box-plot'],
};

export default doc;
