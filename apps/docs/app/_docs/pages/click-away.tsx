import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Calls you when a press lands outside its children.',
  imports: ['ClickAway'],
  choose: { prefer: 'Use click away for a custom surface that should close when people press elsewhere.', instead: [{ id: 'popover', when: 'a Prismata overlay already does it.' }] },
  examples: [{ id: 'menu', title: 'A custom panel', file: 'click-away/Menu.tsx', align: 'start' }],
  props: 'ClickAway',
  a11y: { roles: 'No role.', keys: [], notes: ['It is never the only way to dismiss: give Escape and a visible control the same effect.'] },
  motion: [],
  related: ['popover', 'focus-trap'],
};

export default doc;
