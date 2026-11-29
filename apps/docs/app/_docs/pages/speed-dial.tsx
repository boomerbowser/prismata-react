import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A floating action that opens into a few related actions.',
  imports: ['SpeedDial'],
  choose: {
    prefer: 'Use a speed dial when a screen creates a few kinds of thing and none is the obvious default.',
    instead: [
      { id: 'floating-action', when: 'there is one action.' },
      { id: 'menu', when: 'the choices are many, or belong to a control in the page.' },
    ],
  },
  examples: [
    { id: 'create', title: 'Create', file: 'speed-dial/Create.tsx', minHeight: 320,
      body: <>Each action keeps a visible label: an icon in a set that appeared a moment ago has no context to be read from. Choosing one closes the dial.</> },
  ],
  props: ['SpeedDial', 'FloatingAction'],
  a11y: {
    roles: 'The trigger is a button with aria-expanded. The actions are a named group of buttons, each with its label.',
    keys: [[['Enter', 'Space'], 'Opens or closes the dial; activates an action'], [['Tab'], 'Moves between the trigger and the actions']],
    notes: ['Actions are never icon-only.'],
  },
  motion: [{ recipe: 'menu-in', marks: 'The actions arrive as the dial opens and leave with menu-out as it closes.', live: 'speed-dial/Create.tsx' }],
  related: ['floating-action', 'menu', 'action-bar'],
};

export default doc;
