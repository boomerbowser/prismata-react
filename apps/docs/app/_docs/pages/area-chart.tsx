import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shows a trend with the area beneath it filled.',
  imports: ['AreaChart'],
  choose: { prefer: 'Use an area chart when the size of each part over time matters.', instead: [{ id: 'line-chart', when: 'only the trend matters.' }] },
  examples: [{ id: 'basic', title: 'Stacked', file: 'area-chart/Basic.tsx', align: 'start',
    body: <>Stacked, each series sits on the one below, so the top edge is the total.</> }],
  props: 'AreaChart',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [{ recipe: 'mark-in', marks: 'Marks grow from their baseline when the chart first appears, critically damped so no bar shows a value it does not have.', live: 'area-chart/Basic.tsx' }],
  related: ['line-chart', 'bar-chart'],
};

export default doc;
