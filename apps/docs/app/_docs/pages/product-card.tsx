import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A product in a list: picture, name, price and one action.',
  imports: ['ProductCard'],
  choose: { prefer: 'Use product cards in a catalogue or search results.', instead: [{ id: 'card', when: 'it is not a product.' }, { id: 'cart-item', when: 'it is in the cart.' }] },
  examples: [{ id: 'prints', title: 'Two prints', file: 'product-card/Prints.tsx', align: 'start',
    body: <>The card is not one link: the name is the link and the action is a button, one tab stop each. Photographs from Unsplash; credits are on the Image and Carousel pages.</> }],
  props: 'ProductCard',
  a11y: { roles: 'An article whose heading (h3 by default; headingLevel) is the product link.', keys: [[['Tab'], 'Reaches the name, then the action']], notes: ['A reduced price states what it was.'] },
  motion: [],
  related: ['product-gallery', 'price', 'wishlist-button'],
};

export default doc;
