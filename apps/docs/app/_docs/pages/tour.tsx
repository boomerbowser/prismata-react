import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A short sequence of steps that points at parts of the interface.',
  imports: ['Tour'],
  choose: { prefer: 'Use a tour once, to introduce a new area, and let people leave it at any step.', instead: [{ id: 'popover', when: 'one hint is enough.' }, { id: 'empty-state', when: 'the empty screen can teach by itself.' }] },
  examples: [{ id: 'welcome', title: 'Three steps', file: 'tour/Welcome.tsx', minHeight: 300, align: 'start',
    body: <><code className="inline">onClose</code> says whether it was finished or left.</> }],
  props: 'Tour',
  a11y: { roles: 'A dialog per step. Focus moves to the step itself, not its first button, and each step says its position (“2 of 3”).', keys: [[['Esc'], 'Ends the tour'], [['Tab'], 'Moves between Back, Next and End tour']], notes: ['There is a way out on every step.', 'Focus returns where it was when the tour ends.'] },
  motion: [],
  related: ['popover', 'dialog'],
};

export default doc;
