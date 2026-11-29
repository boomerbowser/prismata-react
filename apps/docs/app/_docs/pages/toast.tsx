import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A short confirmation that appears in a corner and can go by itself.',
  imports: ['ToastProvider', 'useToasts'],
  choose: { prefer: 'Use a toast to confirm an action that happened: saved, sent, archived.', instead: [{ id: 'alert', when: 'the message must stay in the page.' }, { id: 'notification', when: 'it is news kept in a list.' }] },
  examples: [{ id: 'saved', title: 'From a provider', file: 'toast/Saved.tsx', minHeight: 260, align: 'start',
    body: <>A toast with an action never times out, because a lifespan must not remove the only route to an action. Each toast keeps its own clock.</> }],
  props: ['Toast'],
  a11y: { roles: 'A list in a live region that exists before any toast arrives, so the first one is announced. An urgent toast goes to the assertive region.', keys: [[['Tab'], 'Reaches a toast’s action and dismiss control']], notes: ['The dismiss control is named for what it dismisses.'] },
  motion: [{ recipe: 'toast-in', marks: 'A toast arrives in its stack and leaves with toast-out.', live: 'toast/Saved.tsx' }],
  related: ['alert', 'notification', 'banner'],
};

export default doc;
