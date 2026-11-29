import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Several choices from a list, shown as removable chips in the field.',
  imports: ['MultiSelect'],
  choose: { prefer: 'Use a multi select for several choices from a long list: labels, assignees, regions.', instead: [{ id: 'checkbox-group', when: 'the options are few and should all be visible.' }, { id: 'tags-input', when: 'people type their own values.' }] },
  examples: [{ id: 'tags', title: 'With a limit', file: 'multi-select/Tags.tsx', minHeight: 340, align: 'start',
    body: <>At <code className="inline">maxSelected</code> it stops and says why. Filtering never drops a selection that the filter happens to hide.</> }],
  props: 'MultiSelect',
  a11y: { roles: 'A trigger with aria-haspopup="dialog", whose name carries the current selection, opening a dialog that holds a filter field and a multi-selectable listbox. The chips are not tab stops of their own, so a filled field stays one stop in a form.', keys: [[['↓'], 'Moves from the filter into the list'], [['Enter', 'Space'], 'Toggles an option'], [['Esc'], 'Closes the list']],
    notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'Focus rings appear for keyboard focus only.', 'Chosen options are announced, and marked without a check.', 'Each chip’s remove button, named for what it removes, is reachable within the field.'] },
  motion: [{ recipe: 'list-in', marks: 'A chip arrives when an option is chosen and leaves with list-out.', live: 'multi-select/Tags.tsx' }],
  related: ['select', 'tags-input', 'checkbox-group', 'chip'],
};

export default doc;
