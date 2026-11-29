import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The frame every chart is drawn in: caption, plot, legend, tooltip and table.',
  imports: ['ChartSurface'],
  choose: { prefer: 'Use the chart surface to draw a chart Prismata does not ship, so it gets the same caption, table and keyboard model.', instead: [{ id: 'bar-chart', when: 'a shipped chart fits.' }] },
  examples: [{ id: 'custom', title: 'Your own marks', file: 'chart-surface/Custom.tsx', align: 'start',
    body: <>The child is a function of the measured frame. <code className="inline">table</code> is required: every chart carries its data as a table too. Its family includes the chart legend and tooltip.</> }],
  props: 'ChartSurface',
  a11y: { roles: 'A figure named by label, holding a group for the plot and a table behind Show as table.', keys: [[['Enter', 'Space'], 'Shows or hides the table']], notes: ['Empty, it draws and names nothing, but keeps its caption and table control.', 'Loading, it holds its size and nothing moves.'] },
  motion: [],
  related: ['bar-chart', 'line-chart', 'chart-legend'],
};

export default doc;
