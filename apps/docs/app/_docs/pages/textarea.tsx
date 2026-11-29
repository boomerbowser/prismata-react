import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Several lines of text, growing with what is typed.',
  imports: ['TextArea'],
  choose: { prefer: 'Use a textarea for answers that can run to several lines: feedback, a description, a message.', instead: [{ id: 'text-input', when: 'one line is enough.' }, { id: 'rich-text-surface', when: 'the text needs formatting.' }] },
  examples: [{ id: 'limit', title: 'With a limit', file: 'textarea/Limit.tsx', align: 'start',
    body: <>It grows with its content unless <code className="inline">autosize={'{false}'}</code>. With <code className="inline">maxLength</code>, a live region starts speaking only as the limit approaches, and past it the field is invalid and says by how much.</> }],
  props: 'TextArea',
  a11y: { roles: 'A native textarea with its label, from React Aria’s TextField.', keys: [[['Tab'], 'Moves into and out of the field'], [['Enter'], 'Starts a new line']],
    notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'Focus rings appear for keyboard focus only.', 'The character count is silent until it matters.'] },
  motion: [],
  related: ['text-input', 'rich-text-surface', 'form-field'],
};

export default doc;
