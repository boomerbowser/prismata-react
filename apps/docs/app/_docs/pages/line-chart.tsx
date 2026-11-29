import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shows how values change over time.',
  imports: ['LineChart'],
  choose: { prefer: 'Use a line chart for a trend over time.', instead: [{ id: 'area-chart', when: 'the totals matter as well as the trend.' }, { id: 'spark-line', when: 'it sits inline beside a figure.' }] },
  examples: [{ id: 'basic', title: 'Two series', file: 'line-chart/Basic.tsx', align: 'start',
    body: <><code className="inline">fromZero</code> starts the axis at zero; by default it fits the data, because a line shows position, not length.</> }],
  props: 'LineChart',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [{ recipe: 'mark-in', marks: 'Marks grow from their baseline when the chart first appears, critically damped so no bar shows a value it does not have.', live: 'line-chart/Basic.tsx' }],
  related: ['area-chart', 'spark-line', 'bar-chart'],
};

export default doc;
