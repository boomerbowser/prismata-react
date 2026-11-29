import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Centres one child on both axes.',
  imports: ['Center'],
  choose: { prefer: 'Use center for a single thing in an otherwise empty box: a loader, an empty state, an icon.', instead: [{ id: 'container', when: 'you are centring a column of content.' }] },
  examples: [{ id: 'box', title: 'In a box', file: 'center/Box.tsx', align: 'start',
    body: <><code className="inline">inline</code> makes it an inline-flex box, for centring inside a line of text.</> }],
  props: 'Center',
  a11y: { roles: 'Presentational.', keys: [], notes: [] },
  motion: [],
  related: ['container', 'stack', 'empty-state'],
};

export default doc;
