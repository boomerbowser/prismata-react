import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The suggestion list that follows a trigger such as “@” in a text surface.',
  imports: ['Mentions'],
  choose: { prefer: 'Use mentions to suggest people or items as someone types in a message or comment.', instead: [{ id: 'combobox', when: 'the whole field is the choice.' }] },
  examples: [{ id: 'message', title: 'People', file: 'mentions/Message.tsx', minHeight: 320, align: 'start',
    body: <>The editor is yours: you detect the trigger, set <code className="inline">isOpen</code> and the highlighted value, and insert the choice. Focus stays in the text.</> }],
  props: 'Mentions',
  a11y: { roles: 'A listbox offered beside the text surface without taking focus from it, with combobox semantics on the surface.', keys: [[['↑', '↓'], 'Moves the highlight (your editor forwards these)'], [['Enter'], 'Inserts the highlighted option'], [['Esc'], 'Closes the list']], notes: ['It says when nothing matches.', 'The inserted value is announced.'] },
  motion: [{ recipe: 'menu-in', marks: 'The list arrives beside the text.', live: 'mentions/Message.tsx' }],
  related: ['rich-text-surface', 'combobox', 'token-field'],
};

export default doc;
