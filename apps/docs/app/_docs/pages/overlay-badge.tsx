import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A small badge laid over the corner of an avatar or image.',
  imports: ['OverlayBadge'],
  choose: { prefer: 'Use an overlay badge for presence or a count on an avatar or thumbnail.', instead: [{ id: 'badge', when: 'it sits on a control.' }] },
  examples: [{ id: 'status', title: 'On avatars', file: 'overlay-badge/Status.tsx' }],
  props: 'OverlayBadge',
  a11y: { roles: 'Hidden until it has a label; then the label describes its host.', keys: [], notes: ['The badge sits beside its host in the tree, not inside it, so the host’s own name is unchanged.'] },
  motion: [],
  related: ['badge', 'avatar'],
};

export default doc;
