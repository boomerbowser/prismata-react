import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Free text with suggestions: what was typed is the value.',
  imports: ['Autocomplete'],
  choose: { prefer: 'Use autocomplete when any answer is allowed and a list of likely ones saves typing.', instead: [{ id: 'combobox', when: 'the answer must be one of the options.' }] },
  examples: [{ id: 'city', title: 'City', file: 'autocomplete/City.tsx', minHeight: 320, align: 'start' }],
  props: 'ComboBox',
  a11y: { roles: 'A combobox with a listbox popup, from React Aria, allowing a custom value. Focus stays in the field.', keys: [[['↓'], 'Opens the suggestions'], [['Enter'], 'Takes the highlighted suggestion'], [['Esc'], 'Closes the suggestions']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.'] },
  motion: [{ recipe: 'menu-in', marks: 'Suggestions arrive as you type.', live: 'autocomplete/City.tsx' }],
  related: ['combobox', 'search-input', 'mentions'],
};

export default doc;
