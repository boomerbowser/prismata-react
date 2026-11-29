import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A date and a time in one field, with a calendar for the date.',
  imports: ['DateTimePicker'],
  choose: { prefer: 'Use a date-time picker for a moment: a meeting, a deadline.', instead: [{ id: 'date-picker', when: 'only the day matters.' }, { id: 'time-input', when: 'only the time matters.' }] },
  examples: [{ id: 'meeting', title: 'To the minute', file: 'date-time-picker/Meeting.tsx', minHeight: 440, align: 'start',
    body: <>It is a date picker whose granularity defaults to the minute. Pass <code className="inline">granularity="hour"</code> or <code className="inline">"second"</code> to change it. In a 12-hour locale it is wrapped in <code className="inline">NoSsr</code> here until the library’s R-38, a hydration mismatch before AM and PM, is fixed.</> }],
  props: 'DatePicker',
  a11y: { roles: 'Date and time segments, each a spin button, with a calendar in a dialog.', keys: [[['Tab'], 'Moves into and out of the field'], [['↑', '↓'], 'Steps the focused segment'], [['←', '→'], 'Moves between segments'], [['Alt', '↓'], 'Opens the calendar']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.'] },
  motion: [],
  related: ['date-picker', 'time-input', 'calendar'],
};

export default doc;
