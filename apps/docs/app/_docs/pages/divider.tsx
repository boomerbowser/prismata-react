import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A hairline between sections, plain or with a label.',
  imports: ['Divider'],
  choose: {
    prefer: 'Use a divider to separate groups that space alone does not separate clearly.',
    instead: [{ id: 'space', when: 'a larger gap would do.' }],
  },
  examples: [{ id: 'kinds', title: 'Plain, labelled and vertical', file: 'divider/Kinds.tsx', align: 'start' }],
  props: 'Divider',
  a11y: { roles: 'A labelled divider is a separator named by its label. A plain one is decorative and hidden from assistive technology.', keys: [], notes: ['Its line is drawn in the outline colour, so it is not mistaken for a control boundary.'] },
  motion: [],
  related: ['space', 'stack'],
};

export default doc;
