import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A date typed or chosen from a calendar.',
  imports: ['DatePicker'],
  choose: { prefer: 'Use a date picker when seeing the calendar helps: a delivery date, a meeting.', instead: [{ id: 'date-input', when: 'the date is known and typed.' }, { id: 'calendar', when: 'the calendar stands alone on the page.' }] },
  examples: [{ id: 'due', title: 'With limits', file: 'date-picker/Due.tsx', minHeight: 440, align: 'start',
    body: <>Typing always works; the calendar is a second route, never the only one. Dates use <code className="inline">@internationalized/date</code>.</> }],
  props: 'DatePicker',
  a11y: { roles: 'A date field with a button that opens a calendar grid in a dialog, from React Aria.', keys: [[['Tab'], 'Moves into and out of the field'], [['↑', '↓'], 'Steps the focused segment'], [['←', '→'], 'Moves between segments'], [['Alt', '↓'], 'Opens the calendar'], [['←', '→', '↑', '↓'], 'Moves between days in the calendar'], [['Enter'], 'Chooses the day'], [['Esc'], 'Closes the calendar']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'Unavailable dates are announced as unavailable.'] },
  motion: [{ recipe: 'popover-in', marks: 'The calendar arrives in its popover; changing month plays page-in.', live: 'date-picker/Due.tsx' }],
  related: ['date-input', 'date-range-picker', 'calendar'],
};

export default doc;
