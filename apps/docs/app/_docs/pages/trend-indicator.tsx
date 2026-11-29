import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A direction in words, with an arrow.',
  imports: ['TrendIndicator'],
  choose: { prefer: 'Use a trend indicator beside a figure to say which way it moved.', instead: [{ id: 'delta-badge', when: 'you show the size of the change as a signed number.' }] },
  examples: [{ id: 'directions', title: 'Up, down and flat', file: 'trend-indicator/Directions.tsx' }],
  props: 'TrendIndicator',
  a11y: { roles: 'Text: the words are read and the arrow is hidden.', keys: [], notes: ['Each direction has its own glyph as well as its own ink, so colour is never the only signal.'] },
  motion: [],
  related: ['delta-badge', 'statistic'],
};

export default doc;
