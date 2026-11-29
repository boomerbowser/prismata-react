import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One choice from a list that opens in a Frost popover.',
  imports: ['Select'],
  choose: { prefer: 'Use a select for one choice among more than six options, or when space is short.', instead: [{ id: 'radio-group', when: 'there are six or fewer options worth comparing.' }, { id: 'combobox', when: 'the list is long enough to need typing.' }, { id: 'native-select', when: 'the platform’s own picker is better, as on phones in forms.' }] },
  examples: [{ id: 'basic', title: 'Options with a description', file: 'select/Basic.tsx', minHeight: 300, align: 'start',
    body: <>An option’s <code className="inline">description</code> is shown and announced with it. The chosen option is marked by weight and the primary fill, never a check mark.</> }],
  props: 'Select',
  a11y: { roles: 'A button that opens a listbox, from React Aria’s Select, with a hidden native select so forms submit it.', keys: [[['Enter', 'Space', '↓'], 'Opens the list'], [['↑', '↓'], 'Moves through options'], [['Enter'], 'Chooses the option'], [['Esc'], 'Closes without choosing']],
    notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'Focus rings appear for keyboard focus only.', 'Typing a letter jumps to the matching option.'] },
  motion: [{ recipe: 'menu-in', marks: 'The list arrives in its Frost popover and leaves with menu-out.', live: 'select/Basic.tsx' }],
  related: ['combobox', 'native-select', 'multi-select', 'radio-group'],
};

export default doc;
