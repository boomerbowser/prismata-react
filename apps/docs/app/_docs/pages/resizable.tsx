import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A region with a handle people drag, or move by keyboard, to resize it.',
  imports: ['Resizable'],
  choose: { prefer: 'Use a resizable region for a sidebar or panel whose width people adjust.', instead: [{ id: 'split-view', when: 'two panes share the space.' }, { id: 'floating-window', when: 'it floats.' }] },
  examples: [{ id: 'split', title: 'Sidebar and content', file: 'resizable/Split.tsx', align: 'start' }],
  props: 'Resizable',
  a11y: { roles: 'The handle is role separator with aria-valuenow, named by aria-label.', keys: [[['←', '→'], 'Resizes (↑ ↓ when vertical)'], [['Home', 'End'], 'Goes to the minimum or maximum']], notes: ['Dragging is never the only route.'] },
  motion: [{ recipe: 'resize-settle', marks: 'Settles after the size changes; it never animates focus or hides the handle.', live: 'resizable/Split.tsx' }],
  related: ['split-view', 'floating-window'],
};

export default doc;
