import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One view of an application: its header, chrome and content, with one main.',
  imports: ['Screen'],
  choose: { prefer: 'Use a screen for each view inside your app shell, or standalone for a simple page.', instead: [{ id: 'app-shell', when: 'you are laying out the whole application around the views.' }] },
  examples: [{ id: 'reports', title: 'A view', file: 'screen/Reports.tsx', frame: true, minHeight: 420, ownsMain: true,
    body: <>Inside an AppShell it does not render a second main: the shell’s is the one. Standalone it is the main.</> }],
  props: 'Screen',
  a11y: { roles: 'A main landmark named by label when standalone; a plain region inside AppShell. The heading is the view’s name.', keys: [], notes: ['One main per view.'] },
  motion: [],
  related: ['app-shell', 'page-header', 'workspace'],
};

export default doc;
