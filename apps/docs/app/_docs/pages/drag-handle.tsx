import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The grip that lifts an item for dragging, by pointer or keyboard.',
  imports: ['DragHandle'],
  choose: { prefer: 'Use a drag handle on items people reorder or move.', instead: [{ id: 'transfer', when: 'items move between two lists with buttons.' }] },
  examples: [{ id: 'report', title: 'On an item', file: 'drag-handle/Report.tsx',
    body: <><code className="inline">getItems</code> returns the drag data. The drop indicator, its family member, shows where an item will land.</> }],
  props: 'DragHandle',
  a11y: { roles: 'A button from React Aria’s useDrag, named by handleLabel. Each drag state is announced.', keys: [[['Enter'], 'Lifts the item, then drops it'], [['Tab'], 'Moves between drop targets while lifted'], [['Esc'], 'Cancels']], notes: ['Keyboard dragging is required, not optional.'] },
  motion: [{ recipe: 'drag-pickup', marks: 'A visual lift on pick-up; drag-settle after a valid drop.', live: 'drag-handle/Report.tsx' }],
  related: ['transfer', 'list'],
};

export default doc;
