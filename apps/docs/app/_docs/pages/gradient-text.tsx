import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A heading filled with the palette’s seed-to-companion gradient.',
  imports: ['GradientText'],
  choose: { prefer: 'Use gradient text at most once on a marketing view, for a short brand word.', instead: [{ id: 'display', when: 'you need emphasis; weight and size do it better.' }, { id: 'title', when: 'it is any working heading.' }] },
  examples: [{ id: 'accent', title: 'A brand word', file: 'gradient-text/Accent.tsx',
    body: <>Emphasis usually comes from weight or size; keep this for a brand moment.</> }],
  props: 'Title',
  a11y: { roles: 'A real heading, like Title.', keys: [], notes: ['Contrast is checked against the surface at both ends of the gradient.', 'Where clipping is unsupported, and under forced colours, it falls back to a solid colour.'] },
  motion: [],
  related: ['display', 'title'],
};

export default doc;
