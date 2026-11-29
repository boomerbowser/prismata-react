import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A product’s pictures, stepped through and opened large.',
  imports: ['ProductGallery'],
  choose: { prefer: 'Use a product gallery on a product page.', instead: [{ id: 'gallery', when: 'the pictures are not of one product.' }] },
  examples: [{ id: 'print', title: 'Three views', file: 'product-gallery/Print.tsx', align: 'start', body: <>Photographs from Unsplash; credits are on the Image and Carousel pages.</> }],
  props: 'ProductGallery',
  a11y: { roles: 'Thumbnails as buttons; the large view says its position. Zoom is reachable by keyboard.', keys: [[['←', '→'], 'Moves between pictures'], [['Enter'], 'Opens a picture large'], [['Esc'], 'Closes it']], notes: [] },
  motion: [],
  related: ['gallery', 'product-card'],
};

export default doc;
