import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A Resin panel people move and resize over the page.',
  imports: ['FloatingWindow'],
  choose: { prefer: 'Use a floating window for a tool people keep open while they work: an inspector, a palette.', instead: [{ id: 'drawer', when: 'it can sit at an edge.' }, { id: 'dialog', when: 'it needs a decision.' }] },
  examples: [{ id: 'inspector', title: 'Inspector', file: 'floating-window/Inspector.tsx', minHeight: 260, align: 'start' }],
  props: 'FloatingWindow',
  a11y: { roles: 'A named region; a dialog that traps focus only when isModal.', keys: [[['←', '→', '↑', '↓'], 'Moves the window from its title bar'], [['Shift', '←', '→', '↑', '↓'], 'Moves by a larger step'], [['Alt', '←', '→', '↑', '↓'], 'Resizes'], [['Home'], 'Returns to where it started']], notes: ['It never leaves the viewport, and cannot be made smaller than its handle needs.'] },
  motion: [],
  related: ['drawer', 'dialog', 'resizable'],
};

export default doc;
