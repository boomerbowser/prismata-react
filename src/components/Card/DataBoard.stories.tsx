import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { DescriptionList } from '../DescriptionList/index.js';
import { KpiTile } from '../KpiTile/index.js';
import { StatCard } from '../StatCard/index.js';
import { Statistic } from '../Statistic/index.js';
import { Card } from './index.js';

const meta = {
  title: 'Data display/The board',
  component: Card,
  parameters: {
    docs: { description: { component: 'The category as the baseline draws it, in the board\'s order (06 Data display and typography).' } },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj;

const Row = ({ children }: { children: ReactNode }): React.JSX.Element => <div style={{ display: 'flex', flexWrap: 'wrap', gap: 48, alignItems: 'flex-start' }}>{children}</div>;
const Cell = ({ children, width = 320 }: { children: ReactNode; width?: number }): React.JSX.Element => <div style={{ inlineSize: width }}>{children}</div>;
const pairs = (empty = false): { id: string; term: string; value: string }[] => [
  { id: 'owner', term: 'Owner', value: empty ? '—' : 'Ana Silva' },
  { id: 'due', term: 'Due', value: empty ? '—' : '12 Dec' },
  { id: 'status', term: 'Status', value: empty ? '—' : 'In review' },
];

export const EveryState: Story = {
  name: 'Every state, as the board',
  render: () => (
    <div style={{ display: 'grid', gap: 40 }}>
      <Row>
        <Cell><Card><strong>Quarterly report</strong><p style={{ margin: 0 }}>Revenue grew across every region.</p></Card></Cell>
      </Row>
      <Row>
        <Cell><DescriptionList panelled items={pairs()} /></Cell>
        <Cell><DescriptionList panelled items={pairs(true)} /></Cell>
      </Row>
      <Row>
        <Cell width={280}><Statistic panelled label="Revenue" value="€48.2k" /></Cell>
        <Cell width={280}><Statistic panelled label="Revenue" value="€48.2k" trend={{ direction: 'up', label: '+12% this quarter' }} /></Cell>
        <Cell width={280}><Statistic panelled label="Revenue" value="€48.2k" trend={{ direction: 'down', label: '−8% this quarter' }} /></Cell>
        <Cell width={280}><Statistic panelled label="Revenue" value="€48.2k" loading /></Cell>
      </Row>
      <Row>
        <Cell width={280}><StatCard label="Active users" value="2,418" period="+4.2% on last week" /></Cell>
        <Cell width={280}><StatCard label="Active users" value="2,418" loading /></Cell>
        <Cell width={280}><StatCard label="Active users" value="—" empty="No data yet" /></Cell>
      </Row>
      <Row>
        <Cell width={280}><KpiTile label="Conversion" value="3.8%" target="Target 3.5%" attainment={0.9} attainmentLabel="90% of target" /></Cell>
        <Cell width={280}><KpiTile label="Conversion" value="3.8%" target="Target 3.5%" attainment={1} attainmentLabel="on target" onTarget /></Cell>
        <Cell width={280}><KpiTile label="Conversion" value="3.8%" target="Target 3.5%" attainment={0.6} attainmentLabel="off target" onTarget={false} /></Cell>
        <Cell width={280}><KpiTile label="Conversion" value="3.8%" target="Target 3.5%" attainment={0} attainmentLabel="loading" loading /></Cell>
      </Row>
    </div>
  ),
};
