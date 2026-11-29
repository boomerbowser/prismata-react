import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Columns of equal width with one gutter from the spacing scale.',
  imports: ['Grid'],
  choose: {
    prefer: 'Use a grid when you decide the number of columns.',
    instead: [{ id: 'simple-grid', when: 'cells should flow into as many columns as fit.' }, { id: 'masonry', when: 'items have unequal heights and should pack.' }],
  },
  examples: [{ id: 'columns', title: 'Three columns', file: 'grid/Columns.tsx', align: 'start' }],
  props: 'Grid',
  a11y: { roles: 'Presentational.', keys: [], notes: ['Keep the source order the same as the visual order, so reading and tabbing follow what is seen.'] },
  motion: [],
  related: ['simple-grid', 'masonry', 'stack', 'group'],
};

export default doc;
