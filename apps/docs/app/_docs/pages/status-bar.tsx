import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A strip along the bottom of a workspace saying what is happening.',
  imports: ['StatusBar'],
  choose: { prefer: 'Use a status bar for the save and sync state of an editor or tool.', instead: [{ id: 'toast', when: 'the message is a one-off confirmation.' }, { id: 'banner', when: 'it concerns the whole app.' }] },
  examples: [{ id: 'sync', title: 'Saved and syncing', file: 'status-bar/Sync.tsx', align: 'start' }],
  props: 'StatusBar',
  a11y: { roles: 'role status, polite; an error escalates to assertive.', keys: [], notes: [] },
  motion: [],
  related: ['toast', 'loader'],
};

export default doc;
