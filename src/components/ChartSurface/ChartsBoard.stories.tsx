import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { AreaChart } from '../AreaChart/index.js';
import { BarChart } from '../BarChart/index.js';
import { BoxPlot } from '../BoxPlot/index.js';
import { BulletChart } from '../BulletChart/index.js';
import { CalendarHeatmap } from '../CalendarHeatmap/index.js';
import { CandlestickChart } from '../CandlestickChart/index.js';
import { ChartLegend } from '../ChartLegend/index.js';
import { DonutChart } from '../DonutChart/index.js';
import { FunnelChart } from '../FunnelChart/index.js';
import { Gauge } from '../Gauge/index.js';
import { GeoMap } from '../GeoMap/index.js';
import { Heatmap } from '../Heatmap/index.js';
import { Histogram } from '../Histogram/index.js';
import { LineChart } from '../LineChart/index.js';
import { NetworkGraph } from '../NetworkGraph/index.js';
import { PieChart } from '../PieChart/index.js';
import { RadarChart } from '../RadarChart/index.js';
import { Sankey } from '../Sankey/index.js';
import { ScatterChart } from '../ScatterChart/index.js';
import { SparkLine } from '../SparkLine/index.js';
import { Treemap } from '../Treemap/index.js';
import { WaterfallChart } from '../WaterfallChart/index.js';
import { ChartSurface } from './index.js';

const meta = {
  title: 'Charts/The board',
  component: ChartSurface,
  parameters: {
    docs: { description: { component: 'The category as the baseline draws it, in the board\'s order (08 Charts). Point at a datum for its hover face, or tab into a plot and use the arrow keys for its ring.' } },
  },
} satisfies Meta<typeof ChartSurface>;

export default meta;
type Story = StoryObj;

const Cell = ({ children }: { children: ReactNode }): React.JSX.Element => <div style={{ inlineSize: 352, maxInlineSize: '100%' }}>{children}</div>; /* prismata-allow-literal: the board's chart */
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May'];
const values = [42, 68, 55, 86, 74];
const height = 184;
const sources = [['Direct', 40], ['Search', 30], ['Social', 18], ['Email', 12]].map(([name, value]) => ({ name: String(name), value: Number(value) }));
const none = { columns: ['Month', 'Revenue'], rows: [] };
const hex = (id: string, column: number, row: number): { type: string; id: string; properties: { name: string }; geometry: unknown } => ({
  type: 'Feature', id, properties: { name: id },
  geometry: { type: 'Polygon', coordinates: [Array.from({ length: 7 }, (_, corner) => { const turn = ((60 * (corner % 6) + 30) * Math.PI) / 180; return [column * 1.74 + Math.cos(turn), -row * 1.5 + Math.sin(turn)]; })] },
});
const days = Array.from({ length: 98 }, (_, at) => ({ date: new Date(Date.UTC(2026, 8, 7 + at)).toISOString().slice(0, 10), value: ((at * 5 + (at % 7) * 3) % 9) }));

export const EveryState: Story = {
  name: 'Every state, as the board',
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 48, alignItems: 'flex-start', maxInlineSize: 1200 }}>
      <Cell><ChartSurface label="Revenue" height={height} table={none} loading /></Cell>
      <Cell><ChartSurface label="Revenue, no data" height={height} table={none} empty /></Cell>
      <Cell><BarChart label="Orders by month" height={height} categories={months} series={[{ name: 'Orders', values }]} ticks={3} /></Cell>
      <Cell><LineChart label="Sessions" height={height} categories={months} series={[{ name: 'Sessions', values }]} fromZero ticks={3} /></Cell>
      <Cell><AreaChart label="Active users" height={height} categories={months} series={[{ name: 'Users', values }]} points ticks={3} /></Cell>
      <Cell><PieChart label="Sources" height={height} slices={sources} /></Cell>
      <Cell><DonutChart label="Traffic" height={height} slices={sources} centre="18.4k" /></Cell>
      <Cell><ScatterChart label="Spend and return" height={height} xLabel="Spend" yLabel="Return" ticks={3} series={[{ name: 'Search', points: [[1, 2], [2, 3.5], [3.2, 3], [4.5, 5.5], [6, 5], [7, 7.8]].map(([x = 0, y = 0]) => ({ x, y })) }, { name: 'Social', points: [[2.5, 6], [5, 8.2], [7.8, 9], [4, 1.5], [9, 4.2]].map(([x = 0, y = 0]) => ({ x, y })) }]} /></Cell>
      <Cell><RadarChart label="Team skills" height={height} axes={['Craft', 'Speed', 'Care', 'Reach', 'Range']} series={[{ name: 'Team', values: [90, 60, 80, 50, 70] }]} domain={[0, 100]} /></Cell>
      <Cell><SparkLine values={[3, 5, 4, 7, 5.5, 8, 9]} summary={<strong>€48.2k</strong>} summaryFirst /><br /><SparkLine values={[]} summary={<strong>€48.2k, no trend yet</strong>} summaryFirst /></Cell>
      <Cell><Gauge label="Disk used" value={72} valueLabel="72%" /> <Gauge label="Nothing measured" value={null} /></Cell>
      <Cell><Heatmap label="Busy hours" height={height} showValues={false} rowLabels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']} columnLabels={['9', '10', '11', '12', '13', '14', '15', '16']} rows={[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (r * 5 + k * 7 + r * k) % 9))} /></Cell>
      <Cell><FunnelChart label="Checkout funnel" height={height} stages={[{ name: 'Visits', value: 1000 }, { name: 'Basket', value: 620 }, { name: 'Checkout', value: 400 }, { name: 'Paid', value: 280 }]} /></Cell>
      <Cell><ChartLegend entries={['Revenue', 'Costs', 'Margin'].map((name, index) => ({ name, index, shown: index !== 1 }))} onToggle={() => {}} /></Cell>
      <Cell><CalendarHeatmap label="Commits" height={height} days={days} /></Cell>
      <Cell><Treemap label="Storage" height={height} root={{ name: 'Storage', children: [{ name: 'Video', value: 55 }, { name: 'Photos', value: 25 }, { name: 'Docs', value: 11 }, { name: 'Other', value: 9 }] }} /></Cell>
      <Cell><Sankey label="Where visits go" height={height} nodes={['Ads', 'Search', 'Buy', 'Leave'].map((name) => ({ name }))} links={[{ source: 'Ads', target: 'Buy', value: 36 }, { source: 'Ads', target: 'Leave', value: 20 }, { source: 'Search', target: 'Buy', value: 28 }, { source: 'Search', target: 'Leave', value: 20 }]} /></Cell>
      <Cell><CandlestickChart label="ATLS" height={height} ticks={3} candles={[[12, 13, 11.2, 13.6], [13, 12.8, 12.4, 13.7], [12.8, 14.2, 12.6, 14.7], [14.2, 13.7, 13.3, 14.8], [13.7, 14.9, 13.5, 15.4], [14.9, 14.5, 14.1, 15.3]].map(([open = 0, close = 0, low = 0, high = 0], at) => ({ period: `D${at + 1}`, open, close, low, high }))} /></Cell>
      <Cell><WaterfallChart label="Profit bridge" height={height} ticks={3} steps={[{ name: 'Start', value: 50, total: true }, { name: 'Sales', value: 25 }, { name: 'Costs', value: -15 }, { name: 'Other', value: 8 }, { name: 'End', value: 0, total: true }]} /></Cell>
      <Cell><BulletChart label="Revenue" value={34} target={41} max={50} targetLabel="Target" format={(value) => `€${value}k`} ranges={[{ to: 25, name: 'low' }, { to: 37.5, name: 'fair' }, { to: 50, name: 'good' }]} /><br /><BulletChart label="Revenue" value={null} target={41} max={50} format={(value) => `€${value}k`} ranges={[{ to: 25, name: 'low' }, { to: 37.5, name: 'fair' }, { to: 50, name: 'good' }]} /></Cell>
      <Cell><BoxPlot label="Response time" height={height} ticks={3} boxes={[{ name: 'EU', low: 60, q1: 180, median: 250, q3: 330, high: 480 }, { name: 'US', low: 120, q1: 240, median: 300, q3: 370, high: 540, outliers: [585] }, { name: 'Asia', low: 30, q1: 120, median: 170, q3: 240, high: 360 }]} /></Cell>
      <Cell><Histogram label="Order sizes" height={height} ticks={3} bins={8} domain={[0, 80]} values={[12, 27, 42, 54, 45, 30, 18, 9].flatMap((count, at) => Array.from({ length: count }, () => at * 10 + 5))} /></Cell>
      <Cell><GeoMap label="Sales by region" height={height} domain={[0, 100]} features={[hex('A', 0, 0), hex('B', 1, 0), hex('C', 2, 0), hex('D', 0.5, 1), hex('E', 1.5, 1), hex('F', 2.5, 1), hex('G', 1, 2), hex('H', 2, 2)]} values={{ A: 30, B: 70, C: 50, D: 90, E: 40, F: 60, G: 20, H: 80 }} /></Cell>
      <Cell><NetworkGraph label="Who works with whom" height={height} nodes={[['Ana', 15, 30, 3], ['Rui', 45, 15, 5], ['Eva', 80, 30, 2], ['Gil', 30, 80, 2], ['Ivo', 60, 70, 4], ['Lia', 90, 85, 1]].map(([id, x, y, weight]) => ({ id: String(id), x: Number(x), y: Number(y), weight: Number(weight) }))} edges={[['Ana', 'Rui'], ['Rui', 'Eva'], ['Rui', 'Ivo'], ['Ana', 'Gil'], ['Gil', 'Ivo'], ['Ivo', 'Lia'], ['Eva', 'Ivo']].map(([source = '', target = '']) => ({ source, target }))} /></Cell>
    </div>
  ),
};
