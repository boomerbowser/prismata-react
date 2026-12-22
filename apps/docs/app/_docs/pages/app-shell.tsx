import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The regions of a whole view, with Prismata’s materials and landmarks assigned for you.',
  imports: ['AppShell'],
  choose: {
    prefer: 'Use the app shell once, at the root of an application view, so every region gets its material and landmark.',
    instead: [
      { id: 'dashboard-shell', when: 'the view is a dashboard with a fixed set of panels.' },
      { id: 'container', when: 'you only need a centred column inside a page.' },
    ],
  },
  examples: [
    { id: 'workspace', title: 'Header, sidebar and destinations', file: 'app-shell/Workspace.tsx', frame: true, minHeight: 560, ownsMain: true,
      body: <>Plastic underneath, Frost for the header and sidebar, Resin for the floating destinations. Collapsed, the sidebar is a strip of icons and each destination keeps its name, so give every <code className="inline">NavLink</code> an icon.</> },
  ],
  props: 'AppShell',
  a11y: {
    roles: 'banner for the header, navigation for the sidebar (named by sidebarLabel) and the destinations (destinationsLabel), main for the content, contentinfo for the footer. One main per view.',
    keys: [],
    notes: [
      'The regions are props rather than children, so the landmarks cannot be arranged wrongly.',
      'A collapsed sidebar is not focusable, so a keyboard user never lands in links they cannot see.',
    ],
  },
  motion: [],
  related: ['app-bar', 'dashboard-shell', 'nav-link', 'dock', 'container'],
};

export default doc;
