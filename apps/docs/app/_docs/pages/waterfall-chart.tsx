import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shows how a starting value becomes a final one, step by step.',
  imports: ['WaterfallChart'],
  choose: { prefer: 'Use a waterfall to explain how a total was reached.', instead: [{ id: 'bar-chart', when: 'the steps are not additive.' }] },
  examples: [{ id: 'basic', title: 'Revenue to profit', file: 'waterfall-chart/Basic.tsx', align: 'start',
    body: <>Steps marked <code className="inline">total</code> are drawn from zero.</> }],
  props: 'WaterfallChart',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [{ recipe: 'mark-in', marks: 'Marks grow from their baseline when the chart first appears, critically damped so no bar shows a value it does not have.', live: 'waterfall-chart/Basic.tsx' }],
  related: ['bar-chart'],
};

export default doc;
