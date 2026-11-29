import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One colour chosen from a set of named swatches.',
  imports: ['ColorSwatchPicker'],
  choose: { prefer: 'Use a swatch picker for a fixed set: label colours, themes.', instead: [{ id: 'color-area', when: 'any colour is allowed.' }] },
  examples: [{ id: 'label', title: 'Label colour', file: 'color-swatch-picker/Label.tsx' }],
  props: 'ColorSwatchPicker',
  a11y: { roles: 'A listbox of swatches, from React Aria, named by its label. Each option is announced by its colour name.', keys: [[['←', '→', '↑', '↓'], 'Moves between swatches'], [['Enter', 'Space'], 'Chooses the swatch']], notes: ['The chosen swatch is announced by its name.'] },
  motion: [{ recipe: 'selection', marks: 'The chosen swatch’s mark settles in.', live: 'color-swatch-picker/Label.tsx' }],
  related: ['color-swatch', 'color-input'],
};

export default doc;
