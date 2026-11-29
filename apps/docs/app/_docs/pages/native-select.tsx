import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The platform’s own select, in Prismata’s field shell.',
  imports: ['NativeSelect'],
  choose: { prefer: 'Use a native select when the platform’s picker serves best, as on phones, or in a plain form.', instead: [{ id: 'select', when: 'options need descriptions or Prismata’s popover.' }] },
  examples: [{ id: 'country', title: 'Country', file: 'native-select/Country.tsx', align: 'start',
    body: <>A real <code className="inline">select</code>: its options are the platform’s and are never restyled.</> }],
  props: 'NativeSelect',
  a11y: { roles: 'A native select with a bound label.', keys: [[['↑', '↓'], 'Changes the option'], [['Space', 'Alt', '↓'], 'Opens the platform list']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.'] },
  motion: [],
  related: ['select', 'combobox'],
};

export default doc;
