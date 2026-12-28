import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Thumbnails that open into a viewer over the page.',
  imports: ['Gallery'],
  choose: { prefer: 'Use a gallery for photographs people open large and step through.', instead: [{ id: 'image-list', when: 'they are only looked at in place.' }, { id: 'product-gallery', when: 'it shows one product.' }] },
  examples: [{ id: 'coast', title: 'Coast', file: 'gallery/Coast.tsx', align: 'start',
    body: <>Thumbnails take an empty alt, because the tile’s label names them. Photographs from Unsplash; credits are on the Image and Carousel pages.</> }],
  props: 'Gallery',
  a11y: { roles: 'A list of buttons; the viewer is a dialog that contains focus and says the position (“2 of 4”).', keys: [[['Enter'], 'Opens the viewer'], [['←', '→'], 'Moves between items'], [['Esc'], 'Closes and returns focus to the thumbnail']], notes: [] },
  motion: [],
  related: ['lightbox', 'image-list', 'product-gallery'],
};

export default doc;
