import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Routes every Prismata link through your application’s router.',
  imports: ['RouterProvider'],
  choose: { prefer: 'Wrap your app in a router provider once, with your router’s navigate function.', instead: [{ id: 'anchor', when: 'a link should reload the page.' }] },
  examples: [{ id: 'client', title: 'Client routing', file: 'router-provider/Client.tsx', align: 'start',
    body: <>React Aria’s RouterProvider. In Next.js, pass <code className="inline">router.push</code> from <code className="inline">useRouter</code>.</> }],
  props: 'RouterProvider',
  a11y: { roles: 'No role. Links stay real anchors, so they can be opened in a new tab.', keys: [], notes: ['A modified click (to open in a new tab) is left to the browser.'] },
  motion: [],
  related: ['nav-link', 'anchor', 'theme-provider'],
};

export default doc;
