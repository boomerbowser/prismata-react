import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A choice made by drilling through levels, shown as its whole path.',
  imports: ['Cascader'],
  choose: { prefer: 'Use a cascader for a value deep in a hierarchy: a location, a category.', instead: [{ id: 'select', when: 'the list is flat.' }, { id: 'tree-view', when: 'people browse rather than pick one value.' }] },
  examples: [{ id: 'location', title: 'Region, country, city', file: 'cascader/Location.tsx', minHeight: 360, align: 'start',
    body: <><code className="inline">columnLabels</code> names each column after what it lists. The trigger shows, and announces, the whole path.</> }],
  props: 'Cascader',
  a11y: { roles: 'A button that opens columns, each a named listbox. Options with children say so in their name.', keys: [[['Enter', 'Space'], 'Opens the columns'], [['↑', '↓'], 'Moves within a column'], [['→'], 'Opens the next column'], [['←'], 'Goes back a column'], [['Esc'], 'Closes']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.'] },
  motion: [{ recipe: 'popover-in', marks: 'The columns arrive in their popover.', live: 'cascader/Location.tsx' }],
  related: ['select', 'tree-view', 'combobox'],
};

export default doc;
