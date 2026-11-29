import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The control that shows and hides navigation on narrow screens.',
  imports: ['Burger'],
  choose: { prefer: 'Use a burger when the navigation does not fit beside the content and moves into a drawer or panel.', instead: [{ id: 'nav-rail', when: 'there is room to show the destinations.' }] },
  examples: [{ id: 'toggle', title: 'Controls a panel', file: 'burger/Toggle.tsx', align: 'start',
    body: <>It is controlled: you own <code className="inline">isOpen</code>. Pass the id of what it shows as <code className="inline">controls</code>.</> }],
  props: 'Burger',
  a11y: { roles: 'A button with a real name, aria-expanded, and aria-controls pointing at what it discloses.', keys: [[['Enter', 'Space'], 'Opens or closes']], notes: ['Its name stays the same when open; the state is aria-expanded.'] },
  motion: [{ recipe: 'icon-turn', marks: 'The lines turn into a cross as it opens, after aria-expanded is set.', live: 'burger/Toggle.tsx' }],
  related: ['drawer', 'nav-rail', 'navigation-menu'],
};

export default doc;
