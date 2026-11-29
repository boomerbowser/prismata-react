import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Named panes of a working view, with one able to take the stage.',
  imports: ['Workspace'],
  choose: { prefer: 'Use a workspace for tools with several panes people focus between.', instead: [{ id: 'split-view', when: 'there are two panes.' }, { id: 'dashboard-shell', when: 'it is a dashboard.' }] },
  examples: [{ id: 'panes', title: 'Three panes', file: 'workspace/Panes.tsx', frame: true, minHeight: 320 }],
  props: 'Workspace',
  a11y: { roles: 'Each pane is a named region; focus order follows the visual order.', keys: [], notes: ['A pane hidden by focusing another is hidden, not removed from reach.'] },
  motion: [],
  related: ['focus-mode', 'split-view', 'screen'],
};

export default doc;
