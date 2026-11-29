import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Chooses a product’s variant: size, colour, edition.',
  imports: ['VariantSelector'],
  choose: { prefer: 'Use a variant selector on a product page.', instead: [{ id: 'radio-group', when: 'it is not a product option.' }, { id: 'select', when: 'there are many variants.' }] },
  examples: [{ id: 'size', title: 'Pills and swatches', file: 'variant-selector/Size.tsx', align: 'start',
    body: <>An unavailable option stays visible and says why. A swatch carries its name as text.</> }],
  props: 'VariantSelector',
  a11y: { roles: 'A radio group, from React Aria. Selection is label weight, never a check.', keys: [[['←', '→'], 'Moves to and selects the next variant'], [['Tab'], 'Enters and leaves the group']], notes: [] },
  motion: [],
  related: ['radio-group', 'product-card'],
};

export default doc;
