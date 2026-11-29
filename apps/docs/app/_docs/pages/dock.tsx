import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One floating Resin plane of labelled destinations.',
  imports: ['Dock'],
  choose: {
    prefer: 'Use a dock for three to five top-level destinations that float over the content.',
    instead: [{ id: 'nav-rail', when: 'there are more destinations, or a wide screen with room for a panel.' }, { id: 'bottom-navigation', when: 'the bar is pinned to the bottom of a phone screen.' }],
  },
  examples: [{ id: 'destinations', title: 'Destinations', file: 'dock/Destinations.tsx',
    body: <>All destinations share one plane and one Stone label group, not a plane each. The current one is marked by one pill that travels to the new destination (selection-travel), placed at once with reduced motion.</> }],
  props: 'Dock',
  a11y: { roles: 'A named navigation landmark holding one list. The current destination has aria-current="page".', keys: [[['Tab'], 'Moves between destinations'], [['Enter'], 'Follows a destination']], notes: ['Labels are always visible.'] },
  motion: [],
  related: ['bottom-navigation', 'nav-rail', 'app-shell'],
};

export default doc;
