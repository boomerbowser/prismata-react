import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A colour shown with its name.',
  imports: ['ColorSwatch'],
  choose: { prefer: 'Use a swatch to show a colour in a list, a legend or a summary.', instead: [{ id: 'color-swatch-picker', when: 'people choose one.' }] },
  examples: [{ id: 'named', title: 'Named swatches', file: 'color-swatch/Named.tsx' }],
  props: 'ColorSwatch',
  a11y: { roles: 'An image named by its colour name.', keys: [], notes: ['The name is carried as text, because colour cannot be the only carrier.'] },
  motion: [],
  related: ['color-swatch-picker', 'color-input'],
};

export default doc;
