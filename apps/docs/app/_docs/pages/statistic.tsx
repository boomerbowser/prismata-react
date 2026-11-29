import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One figure with its label, unit and trend.',
  imports: ['Statistic'],
  choose: { prefer: 'Use a statistic for a key figure inside a panel or row.', instead: [{ id: 'stat-card', when: 'the figure stands on its own card.' }, { id: 'kpi-tile', when: 'it tracks a target.' }] },
  examples: [{ id: 'revenue', title: 'With trends', file: 'statistic/Revenue.tsx', align: 'start',
    body: <>The trend is said in words; the arrow is hidden. While loading it keeps its box, so nothing shifts.</> }],
  props: 'Statistic',
  a11y: { roles: 'Plain text. The trend’s label is read; its arrow is decoration.', keys: [], notes: ['Direction is never carried by colour or arrow alone.'] },
  motion: [],
  related: ['stat-card', 'kpi-tile', 'trend-indicator', 'rolling-number'],
};

export default doc;
