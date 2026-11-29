import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A month and a year, without a day.',
  imports: ['MonthPicker'],
  choose: { prefer: 'Use a month picker when the question is which month: a billing period, a card expiry.', instead: [{ id: 'date-input', when: 'the day matters.' }, { id: 'year-picker', when: 'only the year matters.' }] },
  examples: [{ id: 'billing', title: 'Billing month', file: 'month-picker/Billing.tsx', align: 'start',
    body: <>Offering a day for a month question invites a wrong answer, so the segment is not there.</> }],
  props: 'DateInput',
  a11y: { roles: 'Month and year segments from React Aria’s DateField, each a spin button.', keys: [[['Tab'], 'Moves into and out of the field'], [['↑', '↓'], 'Steps the focused segment'], [['←', '→'], 'Moves between segments']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.'] },
  motion: [],
  related: ['year-picker', 'date-input'],
};

export default doc;
