import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Top-level destinations in a Resin bar along the bottom of a narrow view.',
  imports: ['BottomNavigation'],
  choose: { prefer: 'Use bottom navigation for three to five destinations on a phone.', instead: [{ id: 'nav-rail', when: 'the screen is wide.' }, { id: 'dock', when: 'the destinations float rather than pin to the edge.' }] },
  examples: [{ id: 'phone', title: 'Four destinations', file: 'bottom-navigation/Phone.tsx',
    body: <>Every label always shows, and every destination gets an equal slot. The pill behind the current one travels to the next (selection-travel).</> }],
  props: 'BottomNavigation',
  a11y: { roles: 'A named navigation landmark. The current destination has aria-current="page", never aria-selected.', keys: [[['Tab'], 'Moves between destinations'], [['Enter'], 'Follows a destination']], notes: ['The page needs bottom padding so the bar never covers its last content.'] },
  motion: [],
  related: ['dock', 'nav-rail', 'app-shell'],
};

export default doc;
