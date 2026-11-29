import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A message with its author and time, as in a chat thread.',
  imports: ['AuthoredBubble'],
  choose: { prefer: 'Use authored bubbles for messages in a conversation.', instead: [{ id: 'activity-feed', when: 'it is a log of actions.' }, { id: 'card', when: 'it is standalone content.' }] },
  examples: [{ id: 'thread', title: 'A thread', file: 'authored-bubble/Thread.tsx', align: 'start',
    body: <><code className="inline">own</code> puts it on the reader’s side; <code className="inline">grouped</code> joins it to the one before. Author and time are always text, not implied by side.</> }],
  props: 'AuthoredBubble',
  a11y: { roles: 'An article, so a thread is a sequence of bounded messages.', keys: [], notes: ['A failed delivery is said in words, in a live region; a pending one is not announced.'] },
  motion: [{ recipe: 'message-in', marks: 'Plays only when you mark a message as newly arrived, never for history.', live: 'authored-bubble/Thread.tsx' }],
  related: ['activity-feed', 'avatar', 'notification'],
};

export default doc;
