import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Turns something on or off, at once.',
  imports: ['Switch'],
  choose: { prefer: 'Use a switch for a setting that applies the moment it is changed.', instead: [{ id: 'checkbox', when: 'the choice is submitted later with a form.' }, { id: 'segmented-control', when: 'there are more than two states.' }] },
  examples: [{ id: 'settings', title: 'Settings', file: 'switch/Settings.tsx', align: 'start' }],
  props: 'Switch',
  a11y: { roles: 'A switch, not a checkbox, from React Aria, announced as on or off.', keys: [[['Space'], 'Turns it on or off']], notes: ['The thumb’s position and its contrast mark the state, never colour alone.'] },
  motion: [{ recipe: 'switch-on', marks: 'The thumb moves after the state is applied; switch-off moves it back.', live: 'switch/Settings.tsx' }],
  related: ['checkbox', 'segmented-control'],
};

export default doc;
