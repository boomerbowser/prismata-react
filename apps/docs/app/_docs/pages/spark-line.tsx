import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A tiny line beside a figure, with a sentence that says what it shows.',
  imports: ['SparkLine'],
  choose: { prefer: 'Use a spark line inline, to give a figure its recent shape.', instead: [{ id: 'line-chart', when: 'the values themselves need reading.' }] },
  examples: [{ id: 'inline', title: 'Beside a figure', file: 'spark-line/Inline.tsx' }],
  props: 'SparkLine',
  a11y: { roles: 'An image whose name is summary; the line itself is decoration.', keys: [], notes: ['summary is required: say the trend in words.'] },
  motion: [],
  related: ['line-chart', 'stat-card', 'trend-indicator'],
};

export default doc;
