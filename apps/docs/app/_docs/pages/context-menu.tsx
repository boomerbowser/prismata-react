import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A menu that opens on the thing itself, by right-click or the keyboard.',
  imports: ['ContextMenu', 'Menu', 'MenuItem'],
  choose: { prefer: 'Use a context menu as a shortcut to actions that are also reachable another way.', instead: [{ id: 'menu', when: 'it is the main way to reach the actions.' }] },
  examples: [{ id: 'file', title: 'On a file', file: 'context-menu/File.tsx', minHeight: 260, align: 'start',
    body: <>A context menu is never the only route to an action.</> }],
  props: 'ContextMenu',
  a11y: { roles: 'A menu from React Aria opened at the pointer, or at the region’s centre from the keyboard.', keys: [[['Shift', 'F10'], 'Opens the menu'], [['Menu'], 'Opens the menu'], [['↑', '↓'], 'Moves between items'], [['Esc'], 'Closes']], notes: [] },
  motion: [],
  related: ['menu', 'menubar'],
};

export default doc;
