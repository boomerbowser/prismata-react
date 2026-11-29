import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A caption for media, beneath it or over it on Stone.',
  imports: ['Caption'],
  choose: { prefer: 'Use a caption to say something about a picture that its alt text does not.', instead: [{ id: 'image-list', when: 'several captioned images form a set.' }] },
  examples: [{ id: 'figure', title: 'Below and overlaid', file: 'caption/Figure.tsx', align: 'start',
    body: <>Overlaid, the caption sits on Stone so it stays legible over any picture. Photographs by Tyler Wanlass and Paul Jarvis on Unsplash.</> }],
  props: 'Caption',
  a11y: { roles: 'A real figure and figcaption.', keys: [], notes: ['A caption never replaces alt text: the two say different things.', 'A hidden caption stays in the accessibility tree.'] },
  motion: [{ recipe: 'caption-in', marks: 'Plays when the caption moves over the media, not on mount.', live: 'caption/Figure.tsx' }],
  related: ['image', 'image-list'],
};

export default doc;
