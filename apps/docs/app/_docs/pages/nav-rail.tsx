import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A vertical Frost panel of destinations that collapses to icons.',
  imports: ['NavRail'],
  choose: {
    prefer: 'Use a navigation rail for an application’s main destinations on wide screens.',
    instead: [{ id: 'bottom-navigation', when: 'the view is narrow, such as a phone.' }, { id: 'dock', when: 'the destinations float over content.' }],
  },
  examples: [{ id: 'rail', title: 'Expanded and collapsed', file: 'nav-rail/Rail.tsx', align: 'start', minHeight: 360,
    body: <>Collapsed, every destination keeps its name, so a screen reader hears the same list. A badge is separated from the label in the name. <code className="inline">isNarrow</code> keeps the words under the icons in a slim column.</> }],
  props: 'NavRail',
  a11y: { roles: 'A navigation landmark named by aria-label. The current destination has aria-current="page".', keys: [[['Tab'], 'Moves between destinations'], [['Enter'], 'Follows a destination']],
    notes: ['Exactly one destination is current, or none when the current id matches nothing.'] },
  motion: [],
  related: ['nav-link', 'app-shell', 'bottom-navigation', 'dock'],
};

export default doc;
