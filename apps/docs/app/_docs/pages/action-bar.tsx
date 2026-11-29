import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The actions for a selection, which appear when something is selected.',
  imports: ['ActionBar'],
  choose: {
    prefer: 'Use an action bar for bulk actions on selected rows, files or messages.',
    instead: [
      { id: 'toolbar', when: 'the actions are always available.' },
      { id: 'floating-action', when: 'there is one action and no selection.' },
    ],
  },
  examples: [
    { id: 'selection', title: 'Appears with a selection', file: 'action-bar/Selection.tsx', minHeight: 220, align: 'start',
      body: <>Select something to see it. The bar is absent, not hidden, while nothing is selected, and it states the count itself.</> },
  ],
  props: 'ActionBar',
  a11y: {
    roles: 'A toolbar from React Aria, named by label. A polite status region announces the count and that the actions are available.',
    keys: [[['Tab'], 'Enters the toolbar'], [['←', '→'], 'Moves between its actions']],
    notes: ['Its arrival is announced once, with the count, because it appears away from where focus is.'],
  },
  motion: [{ recipe: 'menu-in', marks: 'The bar arrives when a selection exists and leaves with menu-out.', live: 'action-bar/Selection.tsx' }],
  related: ['toolbar', 'data-table', 'floating-action'],
};

export default doc;
