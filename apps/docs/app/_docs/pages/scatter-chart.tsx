import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Plots two measures against each other.',
  imports: ['ScatterChart'],
  choose: { prefer: 'Use a scatter chart to show whether two measures move together.', instead: [{ id: 'line-chart', when: 'one measure is time.' }] },
  examples: [{ id: 'basic', title: 'Price and satisfaction', file: 'scatter-chart/Basic.tsx', align: 'start',
    body: <>A point may carry a size, formatted with <code className="inline">formatSize</code>.</> }],
  props: 'ScatterChart',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [{ recipe: 'mark-in', marks: 'Marks grow from their baseline when the chart first appears, critically damped so no bar shows a value it does not have.', live: 'scatter-chart/Basic.tsx' }],
  related: ['line-chart', 'heatmap'],
};

export default doc;
