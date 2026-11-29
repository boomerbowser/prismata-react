import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A date typed segment by segment, in the reader’s locale.',
  imports: ['DateInput'],
  choose: { prefer: 'Use a date input when people know the date and type it, such as a date of birth.', instead: [{ id: 'date-picker', when: 'they choose it from a calendar.' }, { id: 'date-range-picker', when: 'they set a start and an end.' }] },
  examples: [{ id: 'birthday', title: 'Typed date', file: 'date-input/Birthday.tsx', align: 'start',
    body: <>The segment order follows the locale. An unset segment shows as a placeholder, never a plausible value.</> }],
  props: 'DateInput',
  a11y: { roles: 'A group of segments from React Aria’s DateField, each its own spin button.', keys: [[['Tab'], 'Moves into and out of the field'], [['↑', '↓'], 'Steps the focused segment'], [['←', '→'], 'Moves between segments']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.'] },
  motion: [],
  related: ['date-picker', 'time-input', 'date-range-picker'],
};

export default doc;
