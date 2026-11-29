import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A signed change, with the sign as a character.',
  imports: ['DeltaBadge'],
  choose: { prefer: 'Use a delta badge for the size of a change beside a figure.', instead: [{ id: 'trend-indicator', when: 'the direction alone matters.' }] },
  examples: [{ id: 'changes', title: 'Positive, negative and zero', file: 'delta-badge/Changes.tsx',
    body: <>A negative takes a true minus sign, not a hyphen. Zero is neutral.</> }],
  props: 'DeltaBadge',
  a11y: { roles: 'Text that says the direction in words and names what changed (description).', keys: [], notes: ['The sign is a character, not a colour.'] },
  motion: [],
  related: ['trend-indicator', 'statistic'],
};

export default doc;
