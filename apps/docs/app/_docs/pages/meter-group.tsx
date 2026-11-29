import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Parts of a whole on one track, each named.',
  imports: ['MeterGroup'],
  choose: { prefer: 'Use a meter group to show how a total divides: storage, budget.', instead: [{ id: 'donut-chart', when: 'the share matters more than the total.' }, { id: 'progress', when: 'there is one part.' }] },
  examples: [{ id: 'storage', title: 'Storage', file: 'meter-group/Storage.tsx', align: 'start',
    body: <>Without <code className="inline">total</code> the segments fill the track.</> }],
  props: 'MeterGroup',
  a11y: { roles: 'Each segment is its own meter, measured against the whole and named in words.', keys: [], notes: ['The legend names every segment, not only its swatch.'] },
  motion: [],
  related: ['progress', 'donut-chart', 'bar-chart'],
};

export default doc;
