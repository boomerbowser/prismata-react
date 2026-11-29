import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Related actions on one Resin plane, divided by hairlines.',
  imports: ['ButtonGroup'],
  choose: {
    prefer: 'Use a button group for two to five actions on the same subject, such as clipboard or text formatting.',
    instead: [
      { id: 'segmented-control', when: 'exactly one of the options is selected at a time.' },
      { id: 'split-button', when: 'one main action has a menu of variations.' },
      { id: 'toolbar', when: 'the set is long and needs arrow-key navigation.' },
    ],
  },
  examples: [
    { id: 'horizontal', title: 'Horizontal', file: 'button-group/Clipboard.tsx',
      body: <>A group is one plane: a pill outside, square inside, with a hairline between actions.</> },
    { id: 'vertical', title: 'Vertical', file: 'button-group/Vertical.tsx', align: 'start' },
  ],
  props: 'ButtonGroup',
  a11y: {
    roles: 'role group, named by label, when label is given. Without a label it is a plain container and each button stands alone.',
    keys: [[['Tab'], 'Moves to the next button in the group']],
    notes: ['Name the group only when its actions are related; an unnamed group announces nothing.', 'Each button keeps its own name and its own 44px target.'],
  },
  motion: [],
  related: ['button', 'split-button', 'segmented-control', 'toolbar'],
};

export default doc;
