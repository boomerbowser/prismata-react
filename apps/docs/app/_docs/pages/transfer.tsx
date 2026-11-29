import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Moves items between an available list and a chosen one.',
  imports: ['Transfer'],
  choose: { prefer: 'Use a transfer when people build a set from a long list and need to see both sides: permissions, columns to show.', instead: [{ id: 'multi-select', when: 'a compact field is enough.' }, { id: 'checkbox-group', when: 'the options are few.' }] },
  examples: [{ id: 'permissions', title: 'Permissions', file: 'transfer/Permissions.tsx', align: 'start' }],
  props: 'Transfer',
  a11y: { roles: 'Two separately named listboxes on Haze, with named move buttons between them. Each move is announced.', keys: [[['↑', '↓'], 'Moves through a list'], [['Space'], 'Selects an item'], [['Tab'], 'Reaches the move buttons'], [['Enter'], 'Moves the selection']], notes: ['Moving never needs a drag.'] },
  motion: [{ recipe: 'list-in', marks: 'A moved item arrives in its new list.', live: 'transfer/Permissions.tsx' }],
  related: ['multi-select', 'checkbox-group', 'list'],
};

export default doc;
