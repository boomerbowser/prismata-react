import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A text field that filters a list of options as you type.',
  imports: ['ComboBox'],
  choose: { prefer: 'Use a combobox when the list is long and people know what they are looking for.', instead: [{ id: 'select', when: 'the list is short enough to scan.' }, { id: 'autocomplete', when: 'any text is allowed and the list only suggests.' }] },
  examples: [{ id: 'countries', title: 'Filtered list', file: 'combobox/Countries.tsx', minHeight: 320, align: 'start',
    body: <>It says when nothing matches and, with <code className="inline">isLoading</code>, when results are still coming, which is a different thing.</> }],
  props: 'ComboBox',
  a11y: { roles: 'A combobox with a listbox popup, from React Aria. The highlighted option is named by aria-activedescendant, so focus stays in the field.', keys: [[['↓'], 'Opens the list and moves into it'], [['↑', '↓'], 'Moves the highlight'], [['Enter'], 'Chooses the highlighted option'], [['Esc'], 'Closes the list, then clears']],
    notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'Focus rings appear for keyboard focus only.', 'Focus never moves into the list.'] },
  motion: [{ recipe: 'menu-in', marks: 'The list arrives in its popover as you type.', live: 'combobox/Countries.tsx' }],
  related: ['autocomplete', 'select', 'multi-select', 'search-input'],
};

export default doc;
