import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A collection people can see as a grid or a list.',
  imports: ['DataView'],
  choose: { prefer: 'Use a data view when people choose between scanning cards and reading rows.', instead: [{ id: 'simple-grid', when: 'there is one arrangement.' }, { id: 'data-table', when: 'the items have columns.' }] },
  examples: [{ id: 'projects', title: 'Grid and list', file: 'data-view/Projects.tsx', align: 'start',
    body: <><code className="inline">switchable={'{false}'}</code> removes the switch when there is only one arrangement.</> }],
  props: 'DataView',
  a11y: { roles: 'A real list in both layouts. The switch is a named group of real options, named by visible text.', keys: [[['←', '→'], 'Moves between layouts in the switch']], notes: ['An empty collection shows its empty state.'] },
  motion: [],
  related: ['simple-grid', 'data-table', 'list'],
};

export default doc;
