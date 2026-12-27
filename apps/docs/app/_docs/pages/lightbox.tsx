import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One image, large, over the page, with zoom.',
  imports: ['Lightbox'],
  choose: { prefer: 'Use a lightbox to open an image or document page at full size.', instead: [{ id: 'gallery', when: 'there are several to step through; it includes one.' }] },
  examples: [{ id: 'open', title: 'One image', file: 'lightbox/Open.tsx' }],
  props: 'Lightbox',
  a11y: { roles: 'A dialog named by label. Zoom and pan are reachable by keyboard.', keys: [[['+', '-'], 'Zooms in or out'], [['Esc'], 'Closes and returns focus']], notes: [] },
  motion: [],
  related: ['gallery', 'dialog', 'image'],
};

export default doc;
