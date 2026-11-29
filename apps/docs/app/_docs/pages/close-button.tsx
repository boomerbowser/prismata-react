import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Dismisses the container it sits on, and says which one.',
  imports: ['CloseButton'],
  choose: {
    prefer: 'Use a close button in the corner of a panel, dialog, banner or chip that can be dismissed.',
    instead: [{ id: 'icon-button', when: 'the icon does anything other than close.' }],
  },
  examples: [
    { id: 'panel', title: 'Named for what it closes', file: 'close-button/Panel.tsx',
      body: <><code className="inline">closes</code> completes its name: “Close the filters panel”. A page with three dismissible things otherwise has three buttons called Close.</> },
  ],
  props: 'CloseButton',
  a11y: {
    roles: 'A native button named “Close” followed by closes. The icon is aria-hidden.',
    keys: [[['Enter'], 'Closes'], [['Space'], 'Closes']],
    notes: ['Escape must do the same as the button wherever the container supports it; Dialog, Drawer and Popover already do.'],
  },
  motion: [{ recipe: 'press', marks: 'A short squash on press.', live: 'close-button/Panel.tsx' }],
  related: ['icon-button', 'dialog', 'drawer', 'banner'],
};

export default doc;
