import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One item of news, read or unread, with its time and actions.',
  imports: ['Notification'],
  choose: { prefer: 'Use notifications for news kept in a list people come back to.', instead: [{ id: 'toast', when: 'it confirms something just done.' }, { id: 'notification-centre', when: 'you need the whole panel of them.' }] },
  examples: [{ id: 'inbox', title: 'Unread and read', file: 'notification/Inbox.tsx', align: 'start',
    body: <>Unread is marked by label weight, and says “Unread” for a reader who cannot see weight. <code className="inline">dateTime</code> gives a machine-readable time beside the words. Each notification is a list item, so set them in a list.</> }],
  props: 'Notification',
  a11y: { roles: 'A list item with a time element; the dismiss control is named for what it dismisses.', keys: [[['Tab'], 'Reaches its actions']], notes: [] },
  motion: [],
  related: ['notification-centre', 'toast', 'alert'],
};

export default doc;
