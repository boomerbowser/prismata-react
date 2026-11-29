import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Prismata’s small marks for current, busy and field state.',
  imports: ['Indicator'],
  choose: { prefer: 'Use an indicator inside a custom control to show state the control already reports.', instead: [{ id: 'badge', when: 'it carries a count.' }, { id: 'loader', when: 'work is pending and should be announced.' }] },
  examples: [{ id: 'kinds', title: 'Current, busy and field', file: 'indicator/Kinds.tsx',
    body: <>Prismata’s <code className="inline">.pr-indicator</code>. The library’s own controls already use it; reach for it only in your own.</> }],
  props: 'Indicator',
  a11y: { roles: 'aria-hidden. The control it sits on supplies the state; the mark only shows it.', keys: [], notes: ['It is empty, so nothing inside it can become a target.'] },
  motion: [],
  related: ['nav-link', 'loader', 'badge'],
};

export default doc;
