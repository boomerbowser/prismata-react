import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A row of sections whose triggers open panels of links beneath them.',
  imports: ['NavigationMenu'],
  choose: { prefer: 'Use a navigation menu for a site header with a few sections, each holding several destinations.', instead: [{ id: 'menubar', when: 'the items are commands, as in an editor.' }, { id: 'nav-link', when: 'there are only a few destinations.' }] },
  examples: [{ id: 'site', title: 'Two sections', file: 'navigation-menu/Site.tsx', align: 'start', minHeight: 260 }],
  props: 'NavigationMenu',
  a11y: { roles: 'A navigation landmark, not a menu: each trigger is a disclosure button with aria-expanded, and its panel holds ordinary links.', keys: [[['Enter', 'Space'], 'Opens or closes a panel'], [['Esc'], 'Closes the panel and returns focus to its trigger'], [['Tab'], 'Moves into the open panel’s links']],
    notes: ['One panel is open at a time.', 'A closed panel is out of the accessibility tree.'] },
  motion: [],
  related: ['menubar', 'burger', 'nav-link'],
};

export default doc;
