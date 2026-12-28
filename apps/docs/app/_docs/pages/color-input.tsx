import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A colour as an editable text value, with a swatch beside it.',
  imports: ['ColorInput'],
  choose: { prefer: 'Use a colour input when people know or paste a value, such as a brand hex.', instead: [{ id: 'color-swatch-picker', when: 'they choose from a fixed set.' }, { id: 'color-area', when: 'they explore visually.' }] },
  examples: [{ id: 'brand', title: 'Hex value', file: 'color-input/Brand.tsx', align: 'start',
    body: <>The text is always editable; the swatch shows the colour but is never its only form. Give it <code>colors</code> and a chevron opens them as a list; leave them out and the field only takes text.</> }],
  props: 'ColorInput',
  a11y: { roles: 'A text field from React Aria’s ColorField, labelled, with the swatch as decoration.', keys: [[['↑', '↓'], 'Steps the value, or moves through the open list'], [['Tab'], 'Goes to the button that opens the list'], [['Enter'], 'Picks the colour'], [['Esc'], 'Closes the list']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'The colour’s name is given as text as well as shown.'] },
  motion: [{ recipe: 'menu-in', marks: 'The list arrives.', live: 'color-input/Brand.tsx' }, { recipe: 'menu-out', marks: 'The list leaves.', live: 'color-input/Brand.tsx' }],
  related: ['color-swatch-picker', 'color-area', 'color-slider'],
};

export default doc;
