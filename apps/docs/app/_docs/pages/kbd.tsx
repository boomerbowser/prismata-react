import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A key, or keys, to press.',
  imports: ['Kbd'],
  choose: { prefer: 'Use Kbd for keys in instructions and shortcut tables.', instead: [{ id: 'code', when: 'it is something to type, not a key.' }] },
  examples: [{ id: 'shortcut', title: 'In a sentence', file: 'kbd/Shortcut.tsx' }],
  props: 'Kbd',
  a11y: { roles: 'A real kbd element.', keys: [], notes: ['Write symbols a screen reader can say, or pair them with the key’s name.'] },
  motion: [],
  related: ['code', 'command-palette'],
};

export default doc;
