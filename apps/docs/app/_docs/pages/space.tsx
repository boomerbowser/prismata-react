import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One explicit gap from the spacing scale.',
  imports: ['Space'],
  choose: { prefer: 'Use space for the one gap in a sequence that should differ from the rest.', instead: [{ id: 'stack', when: 'every gap is the same.' }] },
  examples: [{ id: 'between', title: 'A larger gap', file: 'space/Between.tsx', align: 'start' }],
  props: 'Space',
  a11y: { roles: 'Presentational and hidden from assistive technology.', keys: [], notes: ['Space never conveys grouping. If two things belong together, group them in markup.'] },
  motion: [],
  related: ['stack', 'divider'],
};

export default doc;
