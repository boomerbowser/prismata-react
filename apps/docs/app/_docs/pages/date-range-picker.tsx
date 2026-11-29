import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A start and an end date, typed or chosen on one calendar.',
  imports: ['DateRangePicker'],
  choose: { prefer: 'Use a date range picker for a span: a stay, a report period.', instead: [{ id: 'date-picker', when: 'one date is enough.' }] },
  examples: [{ id: 'stay', title: 'Stay', file: 'date-range-picker/Stay.tsx', minHeight: 440, align: 'start',
    body: <>Each end has its own name, for forms, and is announced separately.</> }],
  props: 'DateRangePicker',
  a11y: { roles: 'Two date fields, start and end, each named, with a range calendar in a dialog.', keys: [[['Tab'], 'Moves into and out of the field'], [['↑', '↓'], 'Steps the focused segment'], [['←', '→'], 'Moves between segments'], [['Alt', '↓'], 'Opens the calendar'], [['Enter'], 'Chooses the start, then the end']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.'] },
  motion: [],
  related: ['date-picker', 'calendar', 'date-input'],
};

export default doc;
