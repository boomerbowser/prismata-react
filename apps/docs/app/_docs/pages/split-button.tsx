import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A main action beside a disclosure that opens its variations.',
  imports: ['SplitButton'],
  choose: {
    prefer: 'Use a split button when one action is usual and a few close variations are occasional: Save, with Save as copy.',
    instead: [
      { id: 'menu', when: 'no single action is the obvious default.' },
      { id: 'button-group', when: 'every action is equally common.' },
    ],
  },
  examples: [
    { id: 'save', title: 'Default action and disclosure', file: 'split-button/Save.tsx',
      body: <>Two buttons, each with its own name. The menu it opens is yours: pass <code className="inline">isOpen</code> and <code className="inline">onToggleMenu</code> and render a <code className="inline">Menu</code> against it.</> },
  ],
  props: 'SplitButton',
  a11y: {
    roles: 'Two native buttons in a group. The disclosure carries aria-haspopup="menu", aria-expanded and its own name, menuLabel.',
    keys: [[['Tab'], 'Moves from the action to the disclosure'], [['Enter', 'Space'], 'Activates the focused half']],
    notes: ['It is two buttons, because one control that acts differently by where it was pressed cannot be described to someone who cannot see its halves.', 'The menu’s keyboard behaviour belongs to the menu you render.'],
  },
  motion: [],
  related: ['button-group', 'menu', 'button'],
};

export default doc;
