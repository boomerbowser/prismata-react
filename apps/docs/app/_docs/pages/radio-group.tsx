import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One choice from a short list, all of it visible.',
  imports: ['RadioGroup', 'Radio'],
  choose: {
    prefer: 'Use a radio group for two to six options a reader should compare before choosing.',
    instead: [
      { id: 'select', when: 'there are more than six options, or space is short.' },
      { id: 'segmented-control', when: 'the choice switches a view immediately.' },
      { id: 'checkbox-group', when: 'more than one option can be chosen.' },
    ],
  },
  examples: [
    { id: 'basic', title: 'Basic', file: 'radio-group/Basic.tsx', align: 'start' },
    { id: 'horizontal', title: 'Horizontal', file: 'radio-group/Horizontal.tsx', align: 'start' },
    { id: 'invalid', title: 'Description and error', file: 'radio-group/Invalid.tsx', align: 'start',
      body: <>The message is joined to the group, not to a radio, so it is read once when the group is reached.</> },
  ],
  props: 'RadioGroup',
  a11y: {
    roles: 'radiogroup with radio children, from React Aria. The group’s label names it.',
    keys: [[['↑', '↓'], 'Moves to and selects the previous or next radio'], [['Tab'], 'Enters the group on the selected radio, then leaves it']],
    notes: ['Only the selected radio is a Tab stop.', 'A selected radio keeps a visible non-colour mark.'],
  },
  motion: [{ recipe: 'check', marks: 'The indicator confirms the new choice and keeps a non-colour state.', live: 'radio-group/Choice.tsx' }],
  related: ['checkbox-group', 'segmented-control', 'select', 'switch'],
  storybook: 'inputs-choice',
};

export default doc;
