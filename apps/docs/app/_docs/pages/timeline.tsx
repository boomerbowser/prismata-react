import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Events in order, each saying whether it is done, current or still to come.',
  imports: ['Timeline'],
  choose: { prefer: 'Use a timeline for the history or progress of one thing: an order, an incident.', instead: [{ id: 'stepper', when: 'people move through the steps themselves.' }, { id: 'activity-feed', when: 'it is a stream of many people’s actions.' }] },
  examples: [{ id: 'order', title: 'An order', file: 'timeline/Order.tsx', align: 'start' }],
  props: 'Timeline',
  a11y: { roles: 'A named ordered list. The current event has aria-current; each says its status in words.', keys: [], notes: ['The marker is a picture of the status, so it is hidden; the words are read.'] },
  motion: [],
  related: ['stepper', 'activity-feed', 'status-badge'],
};

export default doc;
