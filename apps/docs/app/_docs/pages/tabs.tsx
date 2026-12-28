import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Switches between views of the same subject, one panel at a time.',
  imports: ['Tabs'],
  choose: {
    prefer: 'Use Tabs when the panels are peers and a reader compares them.',
    instead: [
      { id: 'segmented-control', when: 'the choice filters or changes one view rather than replacing it.' },
      { id: 'accordion', when: 'a reader needs several sections open at once.' },
      { id: 'stepper', when: 'the panels are steps that must be done in order.' },
    ],
  },
  examples: [
    { id: 'basic', title: 'Basic', file: 'tabs/Basic.tsx', align: 'start',
      body: <>The selected tab dips under the selected tint and takes weight, on one pill that travels between tabs. Its panel is Frost.</> },
    { id: 'vertical', title: 'Vertical', file: 'tabs/Vertical.tsx', align: 'start',
      body: <>For settings with more sections than fit across. The arrow keys follow the orientation.</> },
    { id: 'disabled-tab', title: 'Disabled tab, visible label', file: 'tabs/Disabled.tsx', align: 'start',
      body: <><code className="inline">labelVisible</code> shows the list’s name above it, so it names the list by reference rather than by aria-label.</> },
  ],
  props: 'Tabs',
  a11y: {
    roles: 'tablist, tab and tabpanel, from React Aria. Each panel is labelled by its tab.',
    keys: [
      [['←', '→'], 'Moves between tabs (↑ ↓ when vertical)'],
      [['Home'], 'First tab'], [['End'], 'Last tab'],
      [['Tab'], 'Leaves the tab list for the panel'],
    ],
    notes: [
      'Selection follows focus. aria-selected and the hidden state change before any motion starts.',
      'A disabled tab is skipped by the arrow keys and announced as unavailable.',
    ],
  },
  motion: [
    { recipe: 'selection-travel', marks: 'The one pill behind the selected tab travels to the new tab. With reduced motion it is placed there at once.', live: 'tabs/Travel.tsx' },
    { recipe: 'tab-in', marks: 'The new panel arrives after its state is set.', live: 'tabs/Travel.tsx' },
  ],
  related: ['segmented-control', 'accordion', 'stepper', 'navigation-menu'],
  storybook: 'navigation-tabs-and-breadcrumbs',
};

export default doc;
