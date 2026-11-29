import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One figure on its own card, read as one sentence.',
  imports: ['StatCard'],
  choose: { prefer: 'Use stat cards for a row of headline figures on a dashboard.', instead: [{ id: 'statistic', when: 'the figure sits inside another panel.' }, { id: 'kpi-tile', when: 'it is measured against a target.' }] },
  examples: [{ id: 'row', title: 'A row of figures', file: 'stat-card/Row.tsx', align: 'start',
    body: <>With <code className="inline">empty</code> it says it has nothing rather than showing a zero.</> }],
  props: 'StatCard',
  a11y: { roles: 'A Card: label, figure, period and trend read in that order.', keys: [], notes: ['The trend is said in words.', 'While loading it keeps its box, so a row does not reflow.'] },
  motion: [],
  related: ['statistic', 'kpi-tile', 'metrics-row'],
};

export default doc;
