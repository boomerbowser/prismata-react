import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Two panes sharing a space, split by a divider people move.',
  imports: ['SplitView'],
  choose: { prefer: 'Use a split view for two working panes: editor and preview, code and output.', instead: [{ id: 'resizable', when: 'one region resizes against the page.' }, { id: 'master-detail', when: 'it is a list and its detail.' }] },
  examples: [{ id: 'editor', title: 'Editor and preview', file: 'split-view/Editor.tsx', align: 'start',
    body: <><code className="inline">collapse</code> lets a pane fold away entirely.</> }],
  props: 'SplitView',
  a11y: { roles: 'The divider is a separator with a value, named by aria-label.', keys: [[['←', '→'], 'Moves the divider (↑ ↓ when vertical)'], [['Home', 'End'], 'Goes to the limits']], notes: [] },
  motion: [],
  related: ['resizable', 'master-detail'],
};

export default doc;
