import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Formats a value as it is typed and submits the raw characters.',
  imports: ['MaskInput'],
  choose: { prefer: 'Use a mask input for values with a fixed shape: card numbers, sort codes.', instead: [{ id: 'text-input', when: 'the shape varies by country, as phone numbers do; validate instead.' }, { id: 'pin-input', when: 'it is a short code.' }] },
  examples: [{ id: 'card', title: 'Card number', file: 'mask-input/Phone.tsx', align: 'start',
    body: <>In <code className="inline">mask</code>, <code className="inline">0</code> is a digit and anything else is a separator. The formatted text is shown; the raw value is what <code className="inline">onChange</code> reports and the form submits.</> }],
  props: 'MaskInput',
  a11y: { roles: 'A native input with its label.', keys: [[['Tab'], 'Moves into and out of the field']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'The mask never traps a screen reader: the characters are read as typed.'] },
  motion: [],
  related: ['text-input', 'pin-input', 'number-input'],
};

export default doc;
