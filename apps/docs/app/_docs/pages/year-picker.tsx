import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A year alone.',
  imports: ['YearPicker'],
  choose: { prefer: 'Use a year picker for a birth year, an expiry or an archive.', instead: [{ id: 'month-picker', when: 'the month matters too.' }] },
  examples: [{ id: 'founded', title: 'Year founded', file: 'year-picker/Founded.tsx', align: 'start' }],
  props: 'DateInput',
  a11y: { roles: 'A year segment from React Aria’s DateField, a spin button.', keys: [[['↑', '↓'], 'Steps the year'], [['Tab'], 'Moves into and out of the field']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.'] },
  motion: [],
  related: ['month-picker', 'date-input'],
};

export default doc;
