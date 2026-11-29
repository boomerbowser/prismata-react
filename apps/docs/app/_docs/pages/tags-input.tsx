import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A field where people type their own values, each becoming a chip.',
  imports: ['TagsInput'],
  choose: { prefer: 'Use a tags input for free-form values: keywords, email recipients.', instead: [{ id: 'multi-select', when: 'the values come from a known list.' }, { id: 'token-field', when: 'values are tokens resolved against a source, such as people.' }] },
  examples: [{ id: 'keywords', title: 'With a limit and validation', file: 'tags-input/Keywords.tsx', align: 'start',
    body: <>A duplicate, a value that fails <code className="inline">validate</code> and one past <code className="inline">maxTags</code> are refused, and it says why.</> }],
  props: 'TagsInput',
  a11y: { roles: 'A labelled text field with a list of chips, each with a named remove button. Additions and removals are announced.', keys: [[['Enter', ','], 'Commits the typed value'], [['Backspace'], 'In an empty field, removes the last chip']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'After a removal, focus returns to the entry.'] },
  motion: [{ recipe: 'list-in', marks: 'A new chip arrives; a removed one leaves with list-out.', live: 'tags-input/Keywords.tsx' }],
  related: ['multi-select', 'token-field', 'chip'],
};

export default doc;
