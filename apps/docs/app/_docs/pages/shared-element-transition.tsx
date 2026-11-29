import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Carries one element between two views, so it reads as the same object.',
  imports: ['SharedElement', 'SharedElementReveal'],
  choose: { prefer: 'Use it when a thumbnail opens into a detail view of the same thing.', instead: [{ id: 'transition', when: 'the two views share nothing.' }] },
  examples: [{ id: 'photo', title: 'Thumbnail to detail', file: 'shared-element-transition/Photo.tsx', align: 'start', minHeight: 360,
    body: <>Two elements with the same <code className="inline">id</code> travel between positions. <code className="inline">SharedElementReveal</code> holds the rest of the view until it lands. Photograph by Tyler Wanlass on Unsplash.</> }],
  props: 'SharedElement',
  a11y: { roles: 'No role of its own; give the element the role and name of what it shows.', keys: [], notes: ['Under reduced motion it is removed entirely and the views swap.', 'It is never the only sign the view changed: the destination has its own heading.'] },
  motion: [],
  related: ['transition', 'image'],
};

export default doc;
