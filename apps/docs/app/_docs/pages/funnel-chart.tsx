import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shows how many are left at each stage of a process.',
  imports: ['FunnelChart'],
  choose: { prefer: 'Use a funnel for a sequence of stages where people drop out.', instead: [{ id: 'bar-chart', when: 'the stages are not a sequence.' }] },
  examples: [{ id: 'basic', title: 'Sign-up', file: 'funnel-chart/Basic.tsx', align: 'start',
    body: <>Each stage shows its share of the first.</> }],
  props: 'FunnelChart',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [{ recipe: 'mark-in', marks: 'Marks grow from their baseline when the chart first appears, critically damped so no bar shows a value it does not have.', live: 'funnel-chart/Basic.tsx' }],
  related: ['bar-chart', 'sankey'],
};

export default doc;
