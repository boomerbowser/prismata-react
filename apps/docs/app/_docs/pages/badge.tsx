import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A count or a dot on another element.',
  imports: ['Badge'],
  choose: { prefer: 'Use a badge for an unread count or a new-activity dot on a control.', instead: [{ id: 'status-badge', when: 'it states a status in words.' }, { id: 'overlay-badge', when: 'it sits on an avatar or image.' }] },
  examples: [{ id: 'counts', title: 'Count, overflow and dot', file: 'badge/Counts.tsx',
    body: <>Past <code className="inline">max</code> it shows “99+”. Zero hides unless <code className="inline">showZero</code>.</> }],
  props: 'Badge',
  a11y: { roles: 'The visual is hidden from assistive technology. description, a whole sentence, is what is announced; without one nothing is.', keys: [], notes: ['Put the count in the host’s name or a description; the number alone means nothing out of context.'] },
  motion: [{ recipe: 'attention', marks: 'A single cue when the count changes; never a loop.', live: 'badge/Counts.tsx' }],
  related: ['status-badge', 'overlay-badge', 'indicator'],
};

export default doc;
