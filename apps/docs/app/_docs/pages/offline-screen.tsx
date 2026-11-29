import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Says the connection is gone, what is safe, and how to retry.',
  imports: ['OfflineScreen'],
  choose: { prefer: 'Use an offline screen when a view needs the network to show anything.', instead: [{ id: 'banner', when: 'the view still works offline.' }] },
  examples: [{ id: 'retry', title: 'Retry', file: 'offline-screen/Retry.tsx', frame: true, minHeight: 320 }],
  props: 'OfflineScreen',
  a11y: { roles: 'A region announced politely, with a real retry button.', keys: [[['Enter', 'Space'], 'Retries']], notes: [] },
  motion: [],
  related: ['error-screen', 'banner'],
};

export default doc;
