import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Filters for a list, with the applied ones shown and removable.',
  imports: ['FilterPanel'],
  choose: { prefer: 'Use a filter panel beside search results or a catalogue.', instead: [{ id: 'chip', when: 'there are only a few quick filters.' }] },
  examples: [{ id: 'prints', title: 'Prints', file: 'filter-panel/Prints.tsx', align: 'start',
    body: <>Changes announce the applied filters and the new result count, politely.</> }],
  props: 'FilterPanel',
  a11y: { roles: 'A named region on Frost holding your controls and the applied filters, each with a named remove button.', keys: [[['Tab'], 'Reaches each filter and remove button']], notes: [] },
  motion: [],
  related: ['chip', 'sort-select', 'drawer'],
};

export default doc;
