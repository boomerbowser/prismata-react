import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A second step beside the control, before an action that matters.',
  imports: ['Popconfirm'],
  choose: { prefer: 'Use an inline confirm for a small destructive action: delete a row, revoke a key.', instead: [{ id: 'dialog', when: 'the decision needs more explanation or input.' }] },
  examples: [{ id: 'delete', title: 'Delete', file: 'popconfirm/Delete.tsx', minHeight: 260,
    body: <>It opens with focus on Cancel, not on the action. While <code className="inline">pending</code>, both buttons are disabled.</> }],
  props: 'Popconfirm',
  a11y: { roles: 'A popover dialog from the trigger. Focus moves in and returns to the trigger on dismiss.', keys: [[['Enter', 'Space'], 'Opens from the trigger'], [['Esc'], 'Cancels'], [['Tab'], 'Moves between Cancel and the action']], notes: ['It closes itself after the action.'] },
  motion: [{ recipe: 'popover-in', marks: 'The confirm arrives beside its trigger.', live: 'popconfirm/Delete.tsx' }],
  related: ['dialog', 'popover', 'button'],
};

export default doc;
