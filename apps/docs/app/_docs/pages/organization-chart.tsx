import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'People and their reporting lines, as a tree you can expand.',
  imports: ['OrganizationChart'],
  choose: { prefer: 'Use an organisation chart for a team’s structure.', instead: [{ id: 'tree-view', when: 'the hierarchy is not of people.' }] },
  examples: [{ id: 'team', title: 'A team', file: 'organization-chart/Team.tsx', align: 'start',
    body: <>The role shows beside each name, never only in a tooltip.</> }],
  props: 'OrganizationChart',
  a11y: { roles: 'A named treegrid: each row announces its depth, position and whether it is expanded; the connectors only draw it.', keys: [[['↑', '↓'], 'Moves between people'], [['→', '←'], 'Expands or collapses a branch']], notes: [] },
  motion: [],
  related: ['tree-view', 'avatar'],
};

export default doc;
