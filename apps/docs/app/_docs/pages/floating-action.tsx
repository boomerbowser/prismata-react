import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The one persistent action of a screen, floating over its content.',
  imports: ['FloatingAction'],
  choose: {
    prefer: 'Use a floating action for the main thing a screen exists to create, such as a new message or document.',
    instead: [
      { id: 'speed-dial', when: 'it opens a small set of creation choices.' },
      { id: 'action-bar', when: 'the actions apply to a selection.' },
      { id: 'button', when: 'the action belongs in the page’s flow.' },
    ],
  },
  examples: [
    { id: 'extended', title: 'Extended', file: 'floating-action/Extended.tsx', minHeight: 200,
      body: <>With <code className="inline">isExtended</code> the label shows beside the icon. It is fixed to the viewport, so the page owes the space beneath it: add scroll padding so the last content is never covered.</> },
    { id: 'compact', title: 'Icon only', file: 'floating-action/Compact.tsx', minHeight: 200,
      body: <>The label is still its accessible name, so the name is the same whichever form it takes.</> },
  ],
  props: 'FloatingAction',
  a11y: {
    roles: 'A native button named by label, whether or not the label is shown.',
    keys: [[['Enter'], 'Activates the action'], [['Space'], 'Activates the action']],
    notes: ['It must not cover the last content of the page or the element that has focus.', 'The press target is at least 44 by 44 pixels.'],
  },
  motion: [{ recipe: 'press', marks: 'The circular Resin action squashes on press and settles.', live: 'floating-action/Compact.tsx' }],
  related: ['speed-dial', 'action-bar', 'icon-button'],
};

export default doc;
