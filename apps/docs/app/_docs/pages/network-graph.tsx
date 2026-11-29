import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shows things and the connections between them.',
  imports: ['NetworkGraph'],
  choose: { prefer: 'Use a network graph for dependencies or relationships.', instead: [{ id: 'tree-view', when: 'the connections form a strict hierarchy.' }, { id: 'sankey', when: 'quantities flow along them.' }] },
  examples: [{ id: 'basic', title: 'Service dependencies', file: 'network-graph/Basic.tsx', align: 'start',
    body: <>You place the nodes; the graph draws and names them.</> }],
  props: 'NetworkGraph',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [],
  related: ['organization-chart', 'sankey'],
};

export default doc;
