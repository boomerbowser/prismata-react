import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A compact pill for a value, a filter or a selection, which can be removable.',
  imports: ['Chip'],
  choose: { prefer: 'Use chips for applied filters, chosen values and quick toggles.', instead: [{ id: 'badge', when: 'it only labels something and is never pressed.' }, { id: 'button', when: 'it performs an action.' }] },
  examples: [{ id: 'filters', title: 'Selectable and removable', file: 'chip/Filters.tsx',
    body: <>A chip is a label until <code className="inline">isSelectable</code> makes it a toggle. A removable chip has its own remove button beside it, never inside the label.</> }],
  props: 'Chip',
  a11y: { roles: 'A plain label; with isSelectable, a toggle button with aria-pressed. The remove control is a separate button named by removeLabel.', keys: [[['Enter', 'Space'], 'Toggles a selectable chip, or activates the remove button']], notes: ['Selectable and removable at once, it is two sibling controls.'] },
  motion: [{ recipe: 'list-out', marks: 'A removed chip leaves; added ones arrive with list-in.', live: 'chip/Filters.tsx' }],
  related: ['tags-input', 'multi-select', 'badge', 'filter-panel'],
};

export default doc;
