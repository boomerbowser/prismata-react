import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A bar of menu triggers, one tab stop, moved through with the arrow keys.',
  imports: ['Menubar'],
  choose: { prefer: 'Use a menubar for an application’s command menus, as in a document editor.', instead: [{ id: 'navigation-menu', when: 'the items are destinations.' }, { id: 'toolbar', when: 'the controls act directly rather than open menus.' }] },
  examples: [{ id: 'document', title: 'File, Edit, View', file: 'menubar/Document.tsx', align: 'start', minHeight: 240 }],
  props: 'Menubar',
  a11y: { roles: 'A named menubar whose triggers are menuitems.', keys: [[['←', '→'], 'Moves between triggers, wrapping at the ends'], [['Home', 'End'], 'Jumps to the first or last trigger'], [['Enter', 'Space', '↓'], 'Opens a trigger’s menu'], [['Esc'], 'Closes the menu']],
    notes: ['The bar is one tab stop, and returns you to the trigger you left.'] },
  motion: [],
  related: ['menu', 'navigation-menu', 'toolbar'],
};

export default doc;
