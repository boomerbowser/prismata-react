import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Plays a material’s arrival and departure when something mounts and unmounts.',
  imports: ['Transition'],
  choose: { prefer: 'Use Transition for your own surfaces that appear and disappear.', instead: [{ id: 'collapse', when: 'a region opens in place.' }, { id: 'animate-on-scroll', when: 'it arrives as it scrolls into view.' }] },
  examples: [{ id: 'presence', title: 'Frost preset', file: 'transition/Presence.tsx', align: 'start',
    body: <><code className="inline">preset</code> is a material (plastic, frost, resin, haze or stone) or the overlay. The leaving element stays until its exit has played.</> }],
  props: 'Transition',
  a11y: { roles: 'No role.', keys: [], notes: ['Reduced motion removes the movement and keeps the state change.', 'It never delays the semantic change; it only animates it.'] },
  motion: [],
  related: ['collapse', 'animate-on-scroll'],
};

export default doc;
