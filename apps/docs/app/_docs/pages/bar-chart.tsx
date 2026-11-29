import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Compares values across categories as bars.',
  imports: ['BarChart'],
  choose: { prefer: 'Use a bar chart to compare amounts across a few categories.', instead: [{ id: 'line-chart', when: 'the categories are points in time and the trend matters.' }, { id: 'waterfall-chart', when: 'it shows how a total was reached.' }] },
  examples: [{ id: 'basic', title: 'Two series', file: 'bar-chart/Basic.tsx', align: 'start',
    body: <><code className="inline">stacked</code> stacks the series. Q4 of 2026 has no value yet, and shows as a gap.</> }],
  props: 'BarChart',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [{ recipe: 'mark-in', marks: 'Marks grow from their baseline when the chart first appears, critically damped so no bar shows a value it does not have.', live: 'bar-chart/Basic.tsx' }],
  related: ['line-chart', 'histogram', 'chart-surface'],
};

export default doc;
