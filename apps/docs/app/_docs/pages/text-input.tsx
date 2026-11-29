import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One line of text, with its label, help and error.',
  imports: ['TextInput'],
  choose: {
    prefer: 'Use a text input for short free text: a name, an email, a title.',
    instead: [
      { id: 'textarea', when: 'the answer can run to several lines.' },
      { id: 'select', when: 'there is a fixed list of answers.' },
      { id: 'number-input', when: 'the answer is a number people step through.' },
    ],
  },
  examples: [
    { id: 'basic', title: 'Label and description', file: 'text-input/Basic.tsx', align: 'start' },
    { id: 'invalid', title: 'Error', file: 'text-input/Invalid.tsx', align: 'start',
      body: <>Supplying <code className="inline">errorMessage</code> marks the field invalid, so the two cannot disagree. Say what to do, not only what is wrong.</> },
    { id: 'states', title: 'Disabled and read-only', file: 'text-input/States.tsx', align: 'start',
      body: <>Read-only stays focusable and readable; disabled is skipped by Tab.</> },
  ],
  props: 'TextInput',
  a11y: {
    roles: 'A native input with its label, from React Aria’s TextField. Every React Aria TextField prop (type, isRequired, validate, name) is accepted.',
    keys: [[['Tab'], 'Moves into and out of the field']],
    notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'Focus rings appear for keyboard focus only.', 'A placeholder is never the label.'],
  },
  motion: [{ recipe: 'field-invalid', marks: 'One low cue when the field becomes invalid, with the error text that stays. It never repeats.', live: 'text-input/Invalid.tsx' }],
  related: ['textarea', 'password-input', 'search-input', 'form-field'],
};

export default doc;
