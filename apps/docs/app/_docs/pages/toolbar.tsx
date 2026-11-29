import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A set of controls that is one tab stop, moved through with the arrow keys.',
  imports: ['Toolbar'],
  choose: { prefer: 'Use a toolbar for a set of related controls people use together, such as formatting.', instead: [{ id: 'button-group', when: 'two to five related actions should each be a tab stop.' }, { id: 'menubar', when: 'the controls open menus.' }] },
  examples: [{ id: 'format', title: 'Formatting', file: 'toolbar/Format.tsx',
    body: <><code className="inline">variant="resin"</code> puts it on its own Resin plane; by default it takes the surface it sits on.</> }],
  props: 'Toolbar',
  a11y: { roles: 'role toolbar from React Aria, named by aria-label, with its orientation declared.', keys: [[['←', '→'], 'Moves between controls'], [['Tab'], 'Leaves the toolbar']], notes: ['The toolbar is one tab stop.'] },
  motion: [],
  related: ['button-group', 'menubar', 'action-bar'],
};

export default doc;
