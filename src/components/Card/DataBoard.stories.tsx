import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Accordion } from '../Accordion/index.js';
import { Avatar } from '../Avatar/index.js';
import { DeltaBadge } from '../DeltaBadge/index.js';
import { DescriptionList } from '../DescriptionList/index.js';
import { KpiTile } from '../KpiTile/index.js';
import { Image } from '../Image/index.js';
import { Kbd } from '../Kbd/index.js';
import { List, ListItem } from '../List/index.js';
import { Glyph } from '../../icons/Glyph.js';
import { StatCard } from '../StatCard/index.js';
import { Statistic } from '../Statistic/index.js';
import { Timeline, type TimelineStatus } from '../Timeline/index.js';
import { TrendIndicator } from '../TrendIndicator/index.js';
import { photos } from '../../../.storybook/fixtures/index.js';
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

const events = (status: TimelineStatus): { id: string; title: string; meta: string; status: TimelineStatus }[] => [
  { id: 'brief', title: 'Brief approved', meta: '2 Dec', status: 'complete' },
  { id: 'review', title: 'Design review', meta: status === 'error' ? 'Blocked: assets missing' : '6 Dec', status },
  { id: 'launch', title: 'Launch', meta: '12 Dec', status: 'upcoming' },
];

const people = ['Ana Silva', 'Rui Costa', 'Joana Reis'];
const rows = (isDisabled = false): { id: string; title: string; children: string; isDisabled?: boolean }[] => [
  { id: 'shipping', title: 'Shipping', children: 'Orders ship within two working days, tracked to your door.', ...(isDisabled ? { isDisabled } : {}) },
  { id: 'returns', title: 'Returns', children: 'Send it back within thirty days.' },
];

export const EveryState: Story = {
  name: 'Every state, as the board',
  render: () => (
    <div style={{ display: 'grid', gap: 40 }}>
      <Row>
        <Cell><Card><strong>Quarterly report</strong><p style={{ margin: 0 }}>Revenue grew across every region.</p></Card></Cell>
      </Row>
      <Row>
        <Cell><List>{people.map((name, at) => <ListItem key={name} leading={<Avatar name={name} />} onPress={() => {}} isSelected={at === 1}>{name}</ListItem>)}</List></Cell>
        <Cell><List>{people.map((name) => <ListItem key={name} leading={<Avatar name={name} />} trailing={<Glyph name="chevron-right" size={18} />}>{name}</ListItem>)}</List></Cell>
        <Cell><List empty="No people yet">{[]}</List></Cell>
      </Row>
      <Row>
        <Cell><DescriptionList panelled items={pairs()} /></Cell>
        <Cell><DescriptionList panelled items={pairs(true)} /></Cell>
      </Row>
      <Row>
        <Cell><Image src={photos.bay} alt="A calm bay below a clear sky" ratio={1.6} /></Cell>
        <Cell><Image src="/missing.jpg" alt="Hills" ratio={1.6} fallback="Image unavailable" /></Cell>
      </Row>
      <Row>{(['complete', 'current', 'upcoming', 'error'] as const).map((status) => <Cell key={status} width={250}><Timeline label={`Launch, ${status}`} items={events(status)} /></Cell>)}</Row>
      <Row>
        <Cell><Accordion items={rows()} /></Cell>
        <Cell><Accordion defaultExpandedKeys={['shipping']} items={rows()} /></Cell>
        <Cell><Accordion items={rows(true)} /></Cell>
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
      <Row>
        <span>Press <Kbd name="Command">⌘</Kbd> <Kbd>K</Kbd> to search</span>
        <TrendIndicator direction="up">+12%</TrendIndicator><TrendIndicator direction="down">−8%</TrendIndicator><TrendIndicator direction="flat">0%</TrendIndicator>
        <DeltaBadge value={0.042} format={{ style: 'percent', minimumFractionDigits: 1 }} /><DeltaBadge value={-0.031} format={{ style: 'percent', minimumFractionDigits: 1 }} /><DeltaBadge value={0} format={{ style: 'percent', minimumFractionDigits: 1 }} />
      </Row>
    </div>
  ),
};
