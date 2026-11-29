import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A Frost band across the top of a view, with its title and actions.',
  imports: ['AppBar'],
  choose: {
    prefer: 'Use an app bar for the title and main actions of a view, usually as the app shell’s header.',
    instead: [{ id: 'toolbar', when: 'the actions belong to one panel rather than the view.' }],
  },
  examples: [{ id: 'section', title: 'Title and actions', file: 'app-bar/Section.tsx', align: 'start',
    body: <>Inside a page it is not the banner: pass <code className="inline">isBanner={'{false}'}</code> and a heading level that fits. It takes its elevation when content scrolls under it, not at rest.</> }],
  props: 'AppBar',
  a11y: { roles: 'banner by default; a plain region with isBanner false. The title is a heading at titleAs.', keys: [], notes: ['There is one banner per page, so a nested bar must not claim it.'] },
  motion: [],
  related: ['app-shell', 'toolbar', 'command-bar'],
};

export default doc;
