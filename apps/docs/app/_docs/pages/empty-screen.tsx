import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A whole screen with nothing in it yet, and the action that fills it.',
  imports: ['EmptyScreen'],
  choose: { prefer: 'Use an empty screen for a view’s first run.', instead: [{ id: 'empty-state', when: 'only part of the screen is empty.' }] },
  examples: [{ id: 'first', title: 'First project', file: 'empty-screen/First.tsx', frame: true, minHeight: 360 }],
  props: 'EmptyScreen',
  a11y: { roles: 'A region named by its title; any illustration is hidden.', keys: [], notes: ['It says what would be here, not only that nothing is.'] },
  motion: [],
  related: ['empty-state', 'error-screen'],
};

export default doc;
