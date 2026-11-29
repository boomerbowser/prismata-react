import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A figure measured against its target.',
  imports: ['KpiTile'],
  choose: { prefer: 'Use a KPI tile when a figure has a goal.', instead: [{ id: 'stat-card', when: 'there is no target.' }, { id: 'progress', when: 'it is a task’s progress.' }] },
  examples: [{ id: 'target', title: 'Off and on target', file: 'kpi-tile/Target.tsx', align: 'start',
    body: <>You make the on-target judgement and word it; the tile shows it.</> }],
  props: 'KpiTile',
  a11y: { roles: 'A real progress element, labelled by the attainment sentence above it.', keys: [], notes: ['Attainment is stated in words, not only in the bar.', 'While loading the bar is indeterminate.'] },
  motion: [],
  related: ['stat-card', 'progress', 'gauge'],
};

export default doc;
