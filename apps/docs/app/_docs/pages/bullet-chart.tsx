import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A value against a target, over qualitative bands.',
  imports: ['BulletChart'],
  choose: { prefer: 'Use a bullet chart for several figures against targets in little space.', instead: [{ id: 'kpi-tile', when: 'one figure stands alone.' }, { id: 'gauge', when: 'it is a live reading.' }] },
  examples: [{ id: 'basic', title: 'Two measures', file: 'bullet-chart/Basic.tsx', align: 'start' }],
  props: 'BulletChart',
  a11y: { roles: 'A meter named by label, saying the value, the target and the band it falls in.', keys: [[['Tab'], 'Focuses the chart']], notes: ['Bands are named, not only shaded.'] },
  motion: [],
  related: ['kpi-tile', 'gauge', 'progress'],
};

export default doc;
