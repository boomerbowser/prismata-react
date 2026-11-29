import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A strip of mutually exclusive options on one Resin plane.',
  imports: ['SegmentedControl'],
  choose: { prefer: 'Use a segmented control for two to five options that switch a view or a mode at once.', instead: [{ id: 'tabs', when: 'each option has its own panel of content.' }, { id: 'radio-group', when: 'the choice is part of a form.' }, { id: 'switch', when: 'there are only on and off.' }] },
  examples: [{ id: 'view', title: 'Calendar view', file: 'segmented-control/View.tsx',
    body: <><code className="inline">labelHidden</code> hides the label visually and keeps the group named.</> }],
  props: 'SegmentedControl',
  a11y: { roles: 'A radio group from React Aria, named by its label. Never aria-selected.', keys: [[['←', '→'], 'Moves to and selects the next option'], [['Tab'], 'Enters on the selected option, then leaves']], notes: ['The group is one tab stop.', 'Selection is weight and the travelling pill, not colour alone.'] },
  motion: [{ recipe: 'selection-travel', marks: 'The one pill behind the selected option travels to the new one.', live: 'segmented-control/View.tsx' }],
  related: ['tabs', 'radio-group', 'switch', 'button-group'],
};

export default doc;
