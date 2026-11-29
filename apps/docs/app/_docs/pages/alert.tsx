import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A message about the page or a task, in one of four statuses.',
  imports: ['Alert'],
  choose: { prefer: 'Use an alert for a message that belongs in the page’s content: a result, a warning, a failure.', instead: [{ id: 'toast', when: 'it confirms an action and can go.' }, { id: 'banner', when: 'it concerns the whole application.' }, { id: 'status-badge', when: 'one word says it.' }] },
  examples: [{ id: 'statuses', title: 'Four statuses', file: 'alert/Statuses.tsx', align: 'start',
    body: <>It is an ordinary region, not a live one, even for danger. Pass <code className="inline">urgent</code> only when it must interrupt. Status colours are core’s, independent of the palette.</> }],
  props: 'Alert',
  a11y: { roles: 'A plain region by default; role alert when urgent. The symbol is hidden; the title and text carry the meaning.', keys: [[['Enter', 'Space'], 'Activates the dismiss control']], notes: ['The dismiss control is named for what it dismisses.', 'With returnFocusTo, focus goes there after dismissal.'] },
  motion: [],
  related: ['banner', 'toast', 'notification', 'result'],
};

export default doc;
