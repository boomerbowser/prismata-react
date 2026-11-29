import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A field whose values become tokens when committed with Enter.',
  imports: ['TokenField'],
  choose: { prefer: 'Use a token field for recipients or identifiers that may contain commas or spaces.', instead: [{ id: 'tags-input', when: 'a comma should also commit a value.' }] },
  examples: [{ id: 'recipients', title: 'Recipients', file: 'token-field/Recipients.tsx', align: 'start',
    body: <>The tags input’s anatomy, committing on Enter only.</> }],
  props: 'TagsInput',
  a11y: { roles: 'A labelled text field with a list of tokens, each with a named remove button. Additions and removals are announced.', keys: [[['Enter'], 'Commits the typed value'], [['Backspace'], 'In an empty field, removes the last token']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.'] },
  motion: [{ recipe: 'list-in', marks: 'A new token arrives.', live: 'token-field/Recipients.tsx' }],
  related: ['tags-input', 'multi-select', 'mentions'],
};

export default doc;
