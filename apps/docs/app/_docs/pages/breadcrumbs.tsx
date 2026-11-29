import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The trail from the top of a hierarchy to the current page.',
  imports: ['Breadcrumbs'],
  choose: {
    prefer: 'Use breadcrumbs on pages two or more levels deep in a hierarchy.',
    instead: [{ id: 'stepper', when: 'the trail is a sequence of steps, not a hierarchy.' }],
  },
  examples: [{ id: 'trail', title: 'Full and collapsed', file: 'breadcrumbs/Trail.tsx', align: 'start',
    body: <>With <code className="inline">maxItems</code> the middle collapses into a menu, keeping the root and the current page. It never hides just one crumb. A crumb added to the trail settles in with the breadcrumb recipe.</> }],
  props: 'Breadcrumbs',
  a11y: { roles: 'A named navigation landmark holding an ordered list. The last crumb is the current page: aria-current="page", and not a link.', keys: [[['Tab'], 'Moves between crumbs'], [['Enter'], 'Follows a crumb, or opens the collapsed ones']],
    notes: ['Separators are not announced.', 'Collapsed crumbs stay reachable, and the menu says how many it holds.'] },
  motion: [],
  related: ['anchor', 'nav-link', 'stepper'],
};

export default doc;
