import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A number, typed or stepped, within bounds.',
  imports: ['NumberInput'],
  choose: { prefer: 'Use a number input for a precise number people may type or adjust by a step: a quantity, a budget.', instead: [{ id: 'slider', when: 'an approximate value on a range is enough.' }, { id: 'quantity-stepper', when: 'it is a quantity in a cart.' }] },
  examples: [
    { id: 'quantity', title: 'Bounds and step', file: 'number-input/Quantity.tsx', align: 'start',
      body: <>At a bound the stepper button is disabled rather than refusing silently.</> },
    { id: 'currency', title: 'Formatted', file: 'number-input/Currency.tsx', align: 'start',
      body: <><code className="inline">formatOptions</code> takes Intl.NumberFormat options, formatted in the provider’s locale.</> },
  ],
  props: 'NumberInput',
  a11y: { roles: 'A spinbutton from React Aria’s NumberField, with stepper buttons named after the field.', keys: [[['↑', '↓'], 'Steps up or down'], [['Page Up', 'Page Down'], 'Steps by a larger amount'], [['Home', 'End'], 'Goes to the minimum or maximum']],
    notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'Focus rings appear for keyboard focus only.', 'Phones get a numeric keypad.'] },
  motion: [],
  related: ['slider', 'quantity-stepper', 'text-input'],
};

export default doc;
