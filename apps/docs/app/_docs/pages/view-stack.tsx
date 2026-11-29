import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Views pushed one over another, with a way back.',
  imports: ['ViewStack'],
  choose: { prefer: 'Use a view stack for drilling into detail in a narrow space: settings, a phone layout.', instead: [{ id: 'master-detail', when: 'there is room for both levels side by side.' }, { id: 'tabs', when: 'the views are peers.' }] },
  examples: [{ id: 'settings', title: 'Settings', file: 'view-stack/Settings.tsx', align: 'start', minHeight: 220,
    body: <>A pushed view arrives from the reading direction’s end (view-push-in); popping mirrors it. <code className="inline">backLabel</code> names the way back.</> }],
  props: 'ViewStack',
  a11y: { roles: 'Focus moves into the new view, and back to its trigger on pop. The back control is a real button.', keys: [[['Enter', 'Space'], 'Goes back from the back button']], notes: ['Right to left, the push comes from the other side.'] },
  motion: [],
  related: ['master-detail', 'tabs'],
};

export default doc;
