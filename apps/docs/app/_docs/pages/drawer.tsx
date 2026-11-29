import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A Frost panel from an edge of the screen, modal or beside the page.',
  imports: ['Drawer'],
  choose: { prefer: 'Use a drawer for filters, details or settings that sit beside the work.', instead: [{ id: 'dialog', when: 'it is a decision.' }, { id: 'popover', when: 'it is small and tied to a control.' }] },
  examples: [{ id: 'filters', title: 'Modal and beside the page', file: 'drawer/Filters.tsx',
    body: <>Modal, it is a dialog over a scrim. With <code className="inline">isModal={'{false}'}</code> it is a complementary landmark, takes no focus, and the page stays reachable. <code className="inline">placement</code> picks the edge.</> }],
  props: 'Drawer',
  a11y: { roles: 'A dialog named by its heading when modal; a complementary landmark when not.', keys: [[['Esc'], 'Closes a modal drawer'], [['Tab'], 'Stays inside a modal drawer']], notes: ['A scrim is drawn only when the page behind is truly blocked.', 'The close control is named for what it closes.'] },
  motion: [{ recipe: 'drawer-in', marks: 'Slides in from its edge after modality is set; drawer-out leaves.', live: 'drawer/Filters.tsx' }],
  related: ['dialog', 'popover', 'burger'],
};

export default doc;
