import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A month grid for choosing a date or a range, standing on the page.',
  imports: ['Calendar', 'RangeCalendar'],
  choose: { prefer: 'Use a calendar on the page when the dates themselves are what people look at: bookings, availability.', instead: [{ id: 'date-picker', when: 'the date belongs in a form field.' }] },
  examples: [{ id: 'standalone', title: 'Single and range', file: 'calendar/Standalone.tsx', align: 'start' }],
  props: ['Calendar'],
  a11y: { roles: 'A named grid from React Aria. Today is marked as current; the chosen day as selected.', keys: [[['←', '→', '↑', '↓'], 'Moves by day and week, across months'], [['Page Up', 'Page Down'], 'Moves by month'], [['Enter', 'Space'], 'Chooses the day']], notes: ['The weekday row is shown and kept out of the accessibility tree; each day is named in full.', 'Days the product cannot accept are refused and announced as unavailable.'] },
  motion: [{ recipe: 'selection', marks: 'The chosen day settles in; changing month plays page-in.', live: 'calendar/Standalone.tsx' }],
  related: ['date-picker', 'date-range-picker', 'calendar-heatmap'],
};

export default doc;
