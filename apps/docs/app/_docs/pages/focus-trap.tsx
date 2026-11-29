import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Keeps keyboard focus inside a region until it is released.',
  imports: ['FocusTrap'],
  choose: { prefer: 'Use a focus trap for a custom modal layer you build yourself.', instead: [{ id: 'dialog', when: 'a dialog will do; it traps focus already.' }, { id: 'drawer', when: 'it is a side panel.' }] },
  examples: [{ id: 'panel', title: 'An inline editor', file: 'focus-trap/Panel.tsx', align: 'start',
    body: <>Tab stays inside until Done. When the trap is removed, focus returns to what opened it.</> }],
  props: 'FocusTrap',
  a11y: { roles: 'No role; it contains focus, focuses the first element when it starts, and restores focus when it ends.', keys: [[['Tab', 'Shift'], 'Cycles within the region']], notes: ['Never trap without a visible, keyboard-reachable way out.'] },
  motion: [],
  related: ['dialog', 'drawer', 'click-away'],
};

export default doc;
