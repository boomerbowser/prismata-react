import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Adds a tab stop to an element without inventing a role.',
  imports: ['Focusable'],
  choose: { prefer: 'Use Focusable so a tooltip or hover card on non-interactive text can be reached by keyboard.', instead: [{ id: 'pressable', when: 'the element also acts.' }] },
  examples: [{ id: 'tip', title: 'A term with a tooltip', file: 'focusable/Tip.tsx', minHeight: 160 }],
  props: 'Focusable',
  a11y: { roles: 'No role is added; it makes its child focusable.', keys: [[['Tab'], 'Focuses the element']], notes: [] },
  motion: [],
  related: ['pressable', 'tooltip'],
};

export default doc;
