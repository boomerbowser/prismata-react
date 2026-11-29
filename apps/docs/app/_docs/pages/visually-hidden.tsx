import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Text for assistive technology that takes no space on screen.',
  imports: ['VisuallyHidden'],
  choose: { prefer: 'Use it to complete a name that is clear by sight but not by ear: “Download the March report”.', instead: [{ id: 'skip-link', when: 'it should appear on focus as a link.' }] },
  examples: [{ id: 'label', title: 'Completing a name', file: 'visually-hidden/Label.tsx',
    body: <>Two buttons read “Download” on screen and “Download the March report” and “Download the April report” to a screen reader.</> }],
  props: 'VisuallyHidden',
  a11y: { roles: 'The element in as, a span by default, clipped rather than display: none, so it is still read.', keys: [], notes: ['With isFocusable it becomes visible when focused.'] },
  motion: [],
  related: ['skip-link', 'tooltip'],
};

export default doc;
