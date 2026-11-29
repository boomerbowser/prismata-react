import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Hides the chrome around content, for working without distraction.',
  imports: ['FocusMode'],
  choose: { prefer: 'Use focus mode in editors and readers.', instead: [{ id: 'workspace', when: 'one pane should take the stage among several.' }] },
  examples: [{ id: 'writing', title: 'Writing', file: 'focus-mode/Writing.tsx', frame: true, minHeight: 240,
    body: <>Entering and leaving are announced; <code className="inline">announce</code> words it.</> }],
  props: 'FocusMode',
  a11y: { roles: 'No role. The chrome is hidden, never removed, so nothing becomes unreachable.', keys: [], notes: [] },
  motion: [],
  related: ['workspace'],
};

export default doc;
