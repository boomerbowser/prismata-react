import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Nested destinations, with the current page and its branch marked.',
  imports: ['NavigationTree'],
  choose: { prefer: 'Use a navigation tree for a deep set of pages, such as documentation sections.', instead: [{ id: 'tree-view', when: 'the rows are data to select.' }, { id: 'nav-rail', when: 'the destinations are flat.' }] },
  examples: [{ id: 'docs', title: 'Sections', file: 'navigation-tree/Docs.tsx', align: 'start',
    body: <><code className="inline">selectedRoute</code> is matched against each item’s <code className="inline">href</code>; a collapsed branch shows that the current page is inside it.</> }],
  props: 'NavigationTree',
  a11y: { roles: 'A named landmark holding a treegrid of pressable rows. The current destination has aria-current; rows announce depth and position.', keys: [[['↑', '↓'], 'Moves between rows'], [['→', '←'], 'Expands or collapses'], [['Enter'], 'Follows the destination']], notes: ['Current is marked by weight and a soft fill, not colour alone.'] },
  motion: [],
  related: ['tree-view', 'nav-rail', 'table-of-contents'],
};

export default doc;
