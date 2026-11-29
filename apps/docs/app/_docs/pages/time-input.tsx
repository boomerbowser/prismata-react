import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A time typed as hour, minute and an optional period.',
  imports: ['TimeInput'],
  choose: { prefer: 'Use a time input for a time of day.', instead: [{ id: 'digital-clock', when: 'people pick from listed times.' }, { id: 'date-time-picker', when: 'the date matters too.' }] },
  examples: [{ id: 'meeting', title: 'Minutes and seconds', file: 'time-input/Meeting.tsx', align: 'start',
    body: <><code className="inline">hourCycle</code> takes 12 or 24; without it the locale decides. A 12-hour field rendered on the server can fail to hydrate, because Node and browsers write a different space before AM and PM (open issue R-38 in the library).</> }],
  props: 'TimeInput',
  a11y: { roles: 'A group of segments from React Aria’s TimeField, each its own spin button.', keys: [[['Tab'], 'Moves into and out of the field'], [['↑', '↓'], 'Steps the focused segment'], [['←', '→'], 'Moves between segments']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.'] },
  motion: [],
  related: ['date-input', 'digital-clock', 'date-time-picker'],
};

export default doc;
