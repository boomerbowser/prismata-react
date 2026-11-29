import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Children one above another, with one spacing step between them.',
  imports: ['Stack'],
  choose: {
    prefer: 'Use a stack for vertical rhythm: one gap, chosen from the scale, instead of margins on each child.',
    instead: [{ id: 'group', when: 'the children sit side by side.' }, { id: 'space', when: 'one particular gap needs to differ.' }],
  },
  examples: [{ id: 'spacing', title: 'One gap', file: 'stack/Spacing.tsx', align: 'start',
    body: <><code className="inline">align="start"</code> keeps controls their own width; by default children stretch across.</> }],
  props: 'Stack',
  a11y: { roles: 'Presentational. as can make it a list or a section.', keys: [], notes: [] },
  motion: [],
  related: ['group', 'space', 'grid'],
};

export default doc;
