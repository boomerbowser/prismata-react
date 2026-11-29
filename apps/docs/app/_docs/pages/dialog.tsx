import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A modal decision on Haze, over the page’s Mirage.',
  imports: ['Dialog'],
  choose: { prefer: 'Use a dialog when a decision must be made before people go on.', instead: [{ id: 'drawer', when: 'it is a panel of detail or settings.' }, { id: 'popconfirm', when: 'it is one small confirmation.' }] },
  examples: [{ id: 'share', title: 'Share', file: 'dialog/Share.tsx',
    body: <><code className="inline">role="alertdialog"</code> for a decision that interrupts. Its body scrolls with the Frost scrollbar; the surface stays still.</> }],
  props: 'Dialog',
  a11y: { roles: 'A modal dialog named by its title, from React Aria. Focus moves in, stays in, and returns to the trigger.', keys: [[['Esc'], 'Closes'], [['Tab'], 'Moves within the dialog only']], notes: ['It is not in the document until it opens.'] },
  motion: [{ recipe: 'drawer-in', marks: 'The surface arrives over Mirage, after focus has moved in.', live: 'dialog/Share.tsx' }],
  related: ['drawer', 'popconfirm', 'scrim'],
};

export default doc;
