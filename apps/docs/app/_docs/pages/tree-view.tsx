import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Nested rows that expand and collapse, with guides for each level.',
  imports: ['TreeView'],
  choose: { prefer: 'Use a tree view for a hierarchy people browse: files, folders, an org chart.', instead: [{ id: 'accordion', when: 'there are only a few sections of content.' }, { id: 'navigation-tree', when: 'the tree is site navigation made of links.' }] },
  examples: [{ id: 'files', title: 'Files', file: 'tree-view/Files.tsx', align: 'start',
    body: <>Haze rows in a Resin frame. A node with <code className="inline">isLoading</code> turns the loading ring before its label while its content is on the way.</> }],
  props: 'TreeView',
  a11y: { roles: 'A named treegrid of rows, each with aria-level, aria-expanded where it can expand, and its position in the set. Not role tree, because each row holds its own expand control.', keys: [[['↑', '↓'], 'Moves between rows'], [['→'], 'Expands a row, or moves to its first child'], [['←'], 'Collapses a row, or moves to its parent'], [['Enter', 'Space'], 'Selects the row']],
    notes: ['The chevron expands without selecting the row.', 'Selection is never shown with a check mark.', 'Disabled rows are skipped.'] },
  motion: [{ recipe: 'accordion-in', marks: 'Revealed rows arrive; rows already on screen do not move.', live: 'tree-view/Files.tsx' }],
  related: ['navigation-tree', 'accordion', 'list'],
};

export default doc;
