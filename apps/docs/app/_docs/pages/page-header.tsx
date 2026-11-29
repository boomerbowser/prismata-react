import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The top of a page: breadcrumbs, the h1, a description and actions.',
  imports: ['PageHeader'],
  choose: { prefer: 'Use a page header at the top of each screen.', instead: [{ id: 'app-bar', when: 'it is the application’s bar, not the page’s.' }] },
  examples: [{ id: 'header', title: 'With breadcrumbs', file: 'page-header/Header.tsx', frame: true, minHeight: 240,
    body: <><code className="inline">titleAs</code> sets the heading level when the header is not the page’s first. <code className="inline">isPlain</code> drops its Frost band.</> }],
  props: 'PageHeader',
  a11y: { roles: 'Holds the h1; the breadcrumbs are a navigation landmark.', keys: [], notes: [] },
  motion: [],
  related: ['screen', 'breadcrumbs', 'app-bar'],
};

export default doc;
