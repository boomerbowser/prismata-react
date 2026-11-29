import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Plays an arrival when content scrolls into view, once.',
  imports: ['AnimateOnScroll'],
  choose: { prefer: 'Use it sparingly, on a marketing page, for a set of items arriving in sequence.', instead: [{ id: 'transition', when: 'the content mounts and unmounts.' }] },
  examples: [{ id: 'cards', title: 'Three cards', file: 'animate-on-scroll/Cards.tsx', align: 'start',
    body: <>Content is present and readable before it plays; it is never revealed by the animation. <code className="inline">recipe</code> is list-in by default.</> }],
  props: 'AnimateOnScroll',
  a11y: { roles: 'No role.', keys: [], notes: ['Under reduced motion nothing moves and everything is shown.'] },
  motion: [],
  related: ['transition'],
};

export default doc;
