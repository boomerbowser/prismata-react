import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A time to the minute.',
  imports: ['DigitalClock'],
  choose: { prefer: 'Use a digital clock for an alarm, an opening hour, a reminder.', instead: [{ id: 'time-input', when: 'seconds matter.' }] },
  examples: [{ id: 'alarm', title: 'Alarm', file: 'digital-clock/Alarm.tsx', align: 'start',
    body: <>The same field as <code className="inline">TimeInput</code>, fixed to minutes and named for what it is usually for.</> }],
  props: 'TimeInput',
  a11y: { roles: 'Hour and minute segments from React Aria’s TimeField, each a spin button.', keys: [[['Tab'], 'Moves into and out of the field'], [['↑', '↓'], 'Steps the focused segment'], [['←', '→'], 'Moves between segments']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.'] },
  motion: [],
  related: ['time-input', 'date-time-picker'],
};

export default doc;
