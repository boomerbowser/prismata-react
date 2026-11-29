import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A list beside the detail of the chosen item, collapsing to one pane when narrow.',
  imports: ['MasterDetail'],
  choose: { prefer: 'Use master detail for mail, tickets, contacts: a list people work through.', instead: [{ id: 'view-stack', when: 'space is always narrow.' }, { id: 'split-view', when: 'the two panes are not list and detail.' }] },
  examples: [{ id: 'inbox', title: 'Inbox', file: 'master-detail/Inbox.tsx', frame: true, minHeight: 320,
    body: <>Try the phone width: choosing a message moves focus to the detail only once the layout has collapsed.</> }],
  props: 'MasterDetail',
  a11y: { roles: 'Two named regions, list and detail, on Frost and Haze.', keys: [], notes: ['With no selection, emptySelection says what to do.'] },
  motion: [],
  related: ['split-view', 'view-stack', 'list'],
};

export default doc;
