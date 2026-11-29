import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Gives any element press behaviour and button semantics.',
  imports: ['Pressable'],
  choose: { prefer: 'Use Pressable when a design calls for a pressable element that no Prismata control fits.', instead: [{ id: 'button', when: 'a button will do; it nearly always will.' }] },
  examples: [{ id: 'row', title: 'A pressable card', file: 'pressable/Row.tsx', align: 'start' }],
  props: 'Pressable',
  a11y: { roles: 'role button on its child unless role says otherwise, with React Aria’s usePress.', keys: [[['Enter', 'Space'], 'Presses']], notes: ['It never swallows keyboard activation.'] },
  motion: [],
  related: ['button', 'focusable'],
};

export default doc;
