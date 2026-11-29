import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Keeps generated ids stable between server and client. On React 18 and later it does nothing.',
  imports: ['SSRProvider'],
  choose: { prefer: 'You can leave it out: React’s own useId already matches ids, and every id in the library comes from it.', instead: [{ id: 'no-ssr', when: 'something cannot render on the server at all.' }] },
  examples: [{ id: 'ids', title: 'Wrapping a field', file: 'ssr-provider/Ids.tsx', align: 'start',
    body: <>It is exported so the name exists where people look for it, with the reason it is not needed. See the <a href="/guides/ssr/">Server rendering guide</a>.</> }],
  props: 'SSRProvider',
  a11y: { roles: 'No role.', keys: [], notes: ['Stable ids keep labels and descriptions attached after hydration.'] },
  motion: [],
  related: ['no-ssr', 'theme-provider'],
};

export default doc;
