import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Related checkboxes under one label, with one help and error text.',
  imports: ['CheckboxGroup', 'Checkbox'],
  choose: { prefer: 'Use a checkbox group when people choose any number of a few related options.', instead: [{ id: 'radio-group', when: 'exactly one option is chosen.' }, { id: 'multi-select', when: 'the options are many.' }] },
  examples: [{ id: 'notify', title: 'Group with a description', file: 'checkbox-group/Notify.tsx', align: 'start',
    body: <>The description and error belong to the group, so they are read once when the group is reached, not with the first option.</> }],
  props: ['CheckboxGroup', 'Checkbox'],
  a11y: { roles: 'A group from React Aria’s CheckboxGroup, named by its label, holding native checkboxes.', keys: [[['Tab'], 'Moves to the next checkbox'], [['Space'], 'Toggles the focused checkbox']], notes: ['Each checkbox is its own tab stop, unlike a radio group.', 'An error sets aria-invalid on the group and is shown as text.'] },
  motion: [{ recipe: 'check', marks: 'Each mark draws in when its box is checked.', live: 'checkbox-group/Notify.tsx' }],
  related: ['checkbox', 'radio-group', 'multi-select', 'fieldset'],
};

export default doc;
