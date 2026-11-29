import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Equal cells that flow into as many columns as the width allows.',
  imports: ['SimpleGrid'],
  choose: {
    prefer: 'Use a simple grid for a set of like items, such as cards or swatches, that should reflow by itself.',
    instead: [{ id: 'grid', when: 'you need a fixed column count.' }],
  },
  examples: [{ id: 'auto-flow', title: 'Auto-flowing cells', file: 'simple-grid/AutoFlow.tsx', align: 'start',
    body: <>Each cell is at least <code className="inline">minCellWidth</code> wide. Narrow the window and the columns drop away without a breakpoint.</> }],
  props: 'SimpleGrid',
  a11y: { roles: 'Presentational. Render a list (as a ul) when the cells are a set.', keys: [], notes: ['Reading order follows source order.'] },
  motion: [],
  related: ['grid', 'masonry', 'card'],
};

export default doc;
