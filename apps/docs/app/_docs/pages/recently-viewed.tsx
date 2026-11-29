import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A strip of products the reader looked at.',
  imports: ['RecentlyViewed'],
  choose: { prefer: 'Use it near the end of a product page or the cart.', instead: [{ id: 'carousel', when: 'it is not product history.' }] },
  examples: [{ id: 'strip', title: 'Three prints', file: 'recently-viewed/Strip.tsx', align: 'start', body: <>Photographs from Unsplash; credits are on the Image and Carousel pages.</> }],
  props: 'RecentlyViewed',
  a11y: { roles: 'A named list; the strip is a keyboard-scrollable region.', keys: [[['Tab'], 'Reaches the strip and each product']], notes: [] },
  motion: [],
  related: ['product-card', 'carousel'],
};

export default doc;
