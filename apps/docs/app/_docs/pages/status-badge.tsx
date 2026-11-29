import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A status in words, reinforced by a symbol and colour.',
  imports: ['StatusBadge'],
  choose: { prefer: 'Use a status badge for the state of an item: ready, failed, scheduled.', instead: [{ id: 'badge', when: 'it is a count.' }, { id: 'alert', when: 'the status needs a sentence of explanation.' }] },
  examples: [{ id: 'statuses', title: 'The five statuses', file: 'status-badge/Statuses.tsx',
    body: <>The word carries the meaning. Symbols and colours are core’s status pairs, independent of the palette.</> }],
  props: 'StatusBadge',
  a11y: { roles: 'Plain text: the word is announced, the symbol is not.', keys: [], notes: ['Neutral shows no symbol.'] },
  motion: [{ recipe: 'success', marks: 'Plays when the status changes to success, never on mount.', live: 'status-badge/Statuses.tsx' }],
  related: ['badge', 'alert', 'timeline'],
};

export default doc;
