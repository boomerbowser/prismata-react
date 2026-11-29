import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A list of actions that opens from a control.',
  imports: ['MenuTrigger', 'Menu', 'MenuItem', 'MenuGroup', 'Submenu'],
  choose: { prefer: 'Use a menu for actions on something, when there are too many for buttons.', instead: [{ id: 'select', when: 'people choose a value.' }, { id: 'context-menu', when: 'it opens on the thing itself.' }, { id: 'command-palette', when: 'people search all commands.' }] },
  examples: [{ id: 'actions', title: 'Groups, shortcuts and a submenu', file: 'menu/Actions.tsx', minHeight: 360,
    body: <>A checkable item reports aria-checked, not selected. Inside a dialog the menu recesses to Haze rather than stacking glass.</> }],
  props: ['Menu', 'MenuItem'],
  a11y: { roles: 'role menu from React Aria, with named groups and menuitems. Shortcuts are announced as shortcuts.', keys: [[['Enter', 'Space', '↓'], 'Opens the menu'], [['↑', '↓'], 'Moves between items'], [['→'], 'Opens a submenu'], [['←', 'Esc'], 'Closes a submenu or the menu'], [['Enter'], 'Runs the item and closes']], notes: ['Typing a letter jumps to the item that starts with it.'] },
  motion: [{ recipe: 'menu-in', marks: 'The menu arrives in its Frost popover; menu-out restores focus as it leaves.', live: 'menu/Actions.tsx' }],
  related: ['context-menu', 'menubar', 'split-button', 'select'],
};

export default doc;
