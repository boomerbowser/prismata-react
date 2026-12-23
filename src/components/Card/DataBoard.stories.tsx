import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Accordion } from '../Accordion/index.js';
import { AuthoredBubble } from '../AuthoredBubble/index.js';
import { Avatar } from '../Avatar/index.js';
import { AvatarGroup } from '../AvatarGroup/index.js';
import { Badge } from '../Badge/index.js';
import { Button } from '../Button/index.js';
import { OverlayBadge } from '../OverlayBadge/index.js';
import { StatusBadge } from '../StatusBadge/index.js';
import { CalendarDate } from '@internationalized/date';
import { Calendar, RangeCalendar } from '../Calendar/index.js';
import { Code } from '../Code/index.js';
import { ImageCompare } from '../ImageCompare/index.js';
import { Marquee } from '../Marquee/index.js';
import { NavigationTree } from '../NavigationTree/index.js';
import { ProseList, ProseListItem } from '../ProseList/index.js';
import { RollingNumber } from '../RollingNumber/index.js';
import { Caption } from '../Caption/index.js';
import { Carousel } from '../Carousel/index.js';
import { DataView } from '../DataView/index.js';
import { DeltaBadge } from '../DeltaBadge/index.js';
import { DescriptionList } from '../DescriptionList/index.js';
import { KpiTile } from '../KpiTile/index.js';
import { ImageList } from '../ImageList/index.js';
import { Image } from '../Image/index.js';
import { DataTable } from '../DataTable/index.js';
import { Kbd } from '../Kbd/index.js';
import { List, ListItem } from '../List/index.js';
import { Glyph } from '../../icons/Glyph.js';
import { Spoiler } from '../Spoiler/index.js';
import { StatCard } from '../StatCard/index.js';
import { Statistic } from '../Statistic/index.js';
import { OrganizationChart } from '../OrganizationChart/index.js';
import { ResizableTable } from '../ResizableTable/index.js';
import { Table } from '../Table/index.js';
import { ThemeIcon } from '../ThemeIcon/index.js';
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

const columns = [{ id: 'report', header: 'Report' }, { id: 'owner', header: 'Owner' }, { id: 'status', header: 'Status' }];
const reports = [['summary', 'Summary', 'Ana', 'Live'], ['plan', 'Plan', 'Rui', 'Draft'], ['budget', 'Budget', 'Joana', 'Live']].map(([id = '', report, owner, status]) => ({ id, cells: { report, owner, status } }));
const launch = 'The launch moved to Friday so the copy can be checked once more and the assets exported at every size. Ana signs it off on Thursday.';
const slides = ['Atlas launch', 'Orbit', 'Nova'].map((name, at) => ({ id: name, label: name, content: <div style={{ textAlign: 'center' }}><strong>{name}</strong><br />{`Slide ${at + 1} of 3`}</div> }));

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
        <Cell width={360}><Table label="Reports" columns={columns} rows={reports} /></Cell>
        <Cell width={360}><Table label="Reports, one chosen" columns={columns} rows={reports.map((row, at) => ({ ...row, isSelected: at === 1 }))} /></Cell>
        <Cell width={360}><Table label="No reports" columns={columns} rows={[]} empty="No reports yet" /></Cell>
        <Cell width={360}><Table label="Reports, loading" columns={columns} rows={[]} loading /></Cell>
        <Cell width={360}><Table label="Reports, sorted" columns={columns.map((column) => ({ ...column, sortable: true }))} rows={reports} sort={{ column: 'report', direction: 'descending' }} onSortChange={() => {}} /></Cell>
        <Cell width={420}><DataTable label="Reports to choose from" columns={columns} rows={reports.map((row) => ({ ...row, name: String(row.cells.report) }))} selectionMode="multiple" defaultSelectedKeys={new Set(['plan'])} /></Cell>
        <Cell width={360}><ResizableTable label="Reports to widen" columns={columns} rows={reports.map((row) => ({ ...row, name: String(row.cells.report) }))} /></Cell>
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
        <Cell width={300}><Spoiler maxHeight="78px">{launch}</Spoiler></Cell>{/* prismata-allow-literal: the board's three lines */}
        <Cell width={300}><Spoiler defaultExpanded>{launch}</Spoiler></Cell>
      </Row>
      <Row>
        <Cell width={352}><Carousel label="Projects" slides={slides} /></Cell>
        <Cell width={352}><Carousel label="Photographs" padding="none" slides={[{ id: 'bay', label: 'The bay', content: <img src={photos.bay} alt="A calm bay below a clear sky" style={{ display: 'block', inlineSize: '100%', borderRadius: 'inherit' }} /> }, { id: 'light', label: 'The lighthouse', content: <img src={photos.lighthouse} alt="A lighthouse above the rocks" style={{ display: 'block', inlineSize: '100%' }} /> }]} /></Cell>
        <Cell width={352}><Carousel label="One project" slides={slides.slice(0, 1)} /></Cell>
      </Row>
      <Row>
        <Cell><AuthoredBubble author="Ana">See you at 3?</AuthoredBubble></Cell>
        <Cell><AuthoredBubble own author="You">On my way now</AuthoredBubble></Cell>
        <Cell><div style={{ display: 'grid', gap: 16 }}><AuthoredBubble author="Ana">See you at 3?</AuthoredBubble><AuthoredBubble grouped author="Ana">Room 2, by the lift</AuthoredBubble></div></Cell>
        <Cell><AuthoredBubble own author="You" delivery="pending" deliveryLabel="Sending…">On my way now</AuthoredBubble></Cell>
        <Cell><AuthoredBubble own author="You" delivery="failed" deliveryLabel="Not sent · Tap to retry">On my way now</AuthoredBubble></Cell>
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
      <Row>
        <Cell><Caption caption="A calm bay, from the north shore"><img src={photos.bay} alt="A calm bay below a clear sky" style={{ display: 'block', inlineSize: '100%' }} /></Caption></Cell>
        <Cell><Caption overlaid caption="A calm bay"><img src={photos.bay} alt="A calm bay below a clear sky" style={{ display: 'block', inlineSize: '100%' }} /></Caption></Cell>
        <Cell width={352}><ImageList label="Places" ratio={1.19} minTileWidth="130px" items={[{ id: 'bay', src: photos.bay, alt: 'A calm bay', caption: 'The bay' }, { id: 'light', src: photos.lighthouse, alt: 'A lighthouse', caption: 'The light', href: '#' }]} /></Cell>{/* prismata-allow-literal: two tiles across, as the board */}
      </Row>
      <Row>
        <Cell width={336}><DataView label="Projects" switchable={false} minCellWidth="120px" items={['Atlas', 'Orbit', 'Nova', 'Pulse'].map((name) => ({ id: name, content: <><strong>{name}</strong><br />Updated today</> }))} /></Cell>{/* prismata-allow-literal: two across, as the board */}
        <Cell width={336}><DataView label="Projects, loading" switchable={false} minCellWidth="120px" items={[]} loading /></Cell>{/* prismata-allow-literal: two across, as the board */}
        <Cell width={336}><DataView label="No projects" switchable={false} items={[]} empty="Nothing to show" /></Cell>
      </Row>
      <Row>
        <Cell><OrganizationChart label="The team" defaultExpandedKeys={['ana']} selectionMode="single" defaultSelectedKeys={['rui']} items={[{ id: 'ana', name: 'Ana', children: [{ id: 'rui', name: 'Rui' }, { id: 'joana', name: 'Joana' }] }]} /></Cell>
        <ThemeIcon><Glyph name="folder" /></ThemeIcon><ThemeIcon variant="surface" shape="circle"><Glyph name="folder" /></ThemeIcon>
      </Row>
      <Row>
        <Avatar size="xl" name="Ana Silva" src={photos.bay} /><Avatar size="xl" name="Ana Silva" /><Avatar size="md" name="Ana Silva" /><Avatar size="sm" name="Ana Silva" /><Avatar size="xl" icon={<Glyph name="folder" />} />
        <AvatarGroup size="lg" label="Four people">{['Ana Silva', 'Rui Costa', 'Joana Reis', 'Gil Sousa'].map((name) => <Avatar key={name} name={name} />)}</AvatarGroup>
        <AvatarGroup size="lg" max={3} label="Eight people">{['Ana Silva', 'Rui Costa', 'Joana Reis', 'Gil Sousa', 'Eva Pinto', 'Ivo Melo', 'Lia Cruz', 'Tom Dias'].map((name) => <Avatar key={name} name={name} />)}</AvatarGroup>
        <OverlayBadge placement="bottom-end" label="Verified" badge={<Glyph name="check" />}><Avatar size="xl" name="Ana Silva" /></OverlayBadge>
      </Row>
      <Row>
        <Badge count={3}><Button iconOnly aria-label="Inbox"><Glyph name="folder" /></Button></Badge><Badge count={0} showZero><Button iconOnly aria-label="Inbox"><Glyph name="folder" /></Button></Badge><Badge count={120}><Button iconOnly aria-label="Inbox"><Glyph name="folder" /></Button></Badge><Badge dot><Button iconOnly aria-label="Inbox"><Glyph name="folder" /></Button></Badge>
        <StatusBadge status="success">Live</StatusBadge><StatusBadge status="attention">Review</StatusBadge><StatusBadge status="danger">Failed</StatusBadge><StatusBadge status="info">New</StatusBadge><StatusBadge status="neutral">Draft</StatusBadge>
      </Row>
      <Row>
        <Calendar label="Departure" defaultValue={new CalendarDate(2026, 12, 16)} />
        <RangeCalendar label="Stay" defaultValue={{ start: new CalendarDate(2026, 12, 14), end: new CalendarDate(2026, 12, 23) }} />
        <Cell width={280}><NavigationTree label="Site" defaultExpandedKeys={['docs']} selectedRoute="/guides" items={[{ id: 'docs', label: 'Docs', children: [{ id: 'guides', label: 'Guides', href: '/guides' }, { id: 'api', label: 'API', href: '/api' }] }, { id: 'blog', label: 'Blog', href: '/blog' }]} /></Cell>
      </Row>
      <Row>
        <Cell><ImageCompare label="Greyscale and colour" before={{ src: photos.hillTownGrey, alt: 'A hill town, in greyscale', caption: 'Before' }} after={{ src: photos.hillTown, alt: 'The same hill town, in colour', caption: 'After' }} /></Cell>
        <Cell width={336}><Code block copyable>{'import { Button }\n  from "@prismata/react";\n<Button>Ship</Button>'}</Code></Cell>{/* prismata-allow-literal: the board's code block */}
        <span>Run <Code>pnpm build</Code> to ship it.</span>
      </Row>
      <Row>
        <Cell width={352}><Marquee label="Project names, passing" speed={30}>{['Atlas', 'Orbit', 'Nova', 'Pulse', 'Vega', 'Lyra', 'Juno'].map((name) => <span key={name} style={{ paddingInlineEnd: 'var(--pr-floor-gap)' }}><strong>{name}</strong></span>)}</Marquee></Cell>{/* prismata-allow-literal: the board's strip and its control */}
        <span style={{ fontSize: 'var(--pr-text-display-size)', fontWeight: 700 }}><RollingNumber value={1284} /></span>
      </Row>
      <Row>
        <Cell><Card href="#"><strong>Quarterly report</strong><br />Revenue grew across every region.</Card></Cell>
        <Cell><Card isSelected><strong>Quarterly report</strong><br />Revenue grew across every region.</Card></Cell>
        <Cell><Card onPress={() => {}} isDisabled><strong>Quarterly report</strong><br />Revenue grew across every region.</Card></Cell>
        <ProseList><ProseListItem checked>Draft the brief</ProseListItem><ProseListItem checked={false}>Export assets</ProseListItem></ProseList>
      </Row>
    </div>
  ),
};
