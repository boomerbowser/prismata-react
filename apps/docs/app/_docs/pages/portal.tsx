import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Renders its children elsewhere in the document, keeping React context.',
  imports: ['Portal'],
  choose: { prefer: 'Use a portal for a custom overlay that must escape a clipping or stacking parent.', instead: [{ id: 'popover', when: 'a Prismata overlay already does it.' }] },
  examples: [{ id: 'to-body', title: 'To the body', file: 'portal/ToBody.tsx', align: 'start',
    body: <><code className="inline">container</code> takes an element or a function returning one; <code className="inline">isDisabled</code> renders nothing.</> }],
  props: 'Portal',
  a11y: { roles: 'No role. Portalled content must keep the focus and reading order of what opened it.', keys: [], notes: ['Context, including the Prismata theme, crosses the portal.'] },
  motion: [],
  related: ['popover', 'dialog', 'no-ssr'],
};

export default doc;
