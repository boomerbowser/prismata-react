import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Children side by side, wrapping onto a new line when they run out of room.',
  imports: ['Group'],
  choose: {
    prefer: 'Use a group for a row of actions, tags or small items.',
    instead: [{ id: 'stack', when: 'the children go one above another.' }, { id: 'button-group', when: 'the actions should read as one control.' }],
  },
  examples: [{ id: 'row', title: 'A row that wraps', file: 'group/Toolbar.tsx',
    body: <>It wraps by default; <code className="inline">wrap={'{false}'}</code> keeps one line.</> }],
  props: ['Group', 'Stack'],
  a11y: { roles: 'Presentational.', keys: [], notes: ['When it wraps, reading and tab order stay in source order.'] },
  motion: [],
  related: ['stack', 'button-group', 'overflow-list'],
};

export default doc;
