import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Saves a product for later, and says what it will do.',
  imports: ['WishlistButton'],
  choose: { prefer: 'Use a wishlist button on product cards and pages.', instead: [{ id: 'icon-button', when: 'it toggles something else.' }] },
  examples: [{ id: 'save', title: 'With and without a label', file: 'wishlist-button/Save.tsx' }],
  props: 'WishlistButton',
  a11y: { roles: 'A toggle with aria-pressed, named for the item (“Save Lighthouse print”).', keys: [[['Enter', 'Space'], 'Saves or removes']], notes: [] },
  motion: [],
  related: ['product-card', 'icon-button'],
};

export default doc;
