import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A Resin toolbar of commands that moves what does not fit into an overflow.',
  imports: ['CommandBar'],
  choose: { prefer: 'Use a command bar for the commands of a view or a selection.', instead: [{ id: 'toolbar', when: 'everything fits.' }, { id: 'menubar', when: 'the commands are grouped in menus.' }] },
  examples: [{ id: 'report', title: 'With overflow', file: 'command-bar/Report.tsx', align: 'start',
    body: <>The overflow is yours to render: a button that opens a menu of the hidden commands.</> }],
  props: 'CommandBar',
  a11y: { roles: 'role toolbar with one tab stop.', keys: [[['←', '→'], 'Moves between commands'], [['Tab'], 'Leaves the bar']], notes: [] },
  motion: [],
  related: ['toolbar', 'overflow-list', 'action-bar'],
};

export default doc;
