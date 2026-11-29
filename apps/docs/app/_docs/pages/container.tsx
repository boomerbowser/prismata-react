import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A centred column at Prismata’s shell or reading width.',
  imports: ['Container'],
  choose: {
    prefer: 'Use a container to cap the width of a page’s content and centre it.',
    instead: [{ id: 'app-shell', when: 'you are laying out a whole application view.' }, { id: 'center', when: 'one element needs centring in a box.' }],
  },
  examples: [
    { id: 'reading', title: 'Reading width', file: 'container/Reading.tsx',
      body: <><code className="inline">width="reading"</code> is core’s reading measure; the default, <code className="inline">shell</code>, is the wider layout width. Both come from core’s layout tokens.</> },
  ],
  props: 'Container',
  a11y: { roles: 'Presentational. It adds no landmark; pass as="section" with a name if the region needs one.', keys: [], notes: ['The gutters grow at wide windows; the measure and the grids inside do not.'] },
  motion: [],
  related: ['app-shell', 'grid', 'stack'],
};

export default doc;
