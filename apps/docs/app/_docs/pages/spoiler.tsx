import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Long content shown partly, with a control to show the rest.',
  imports: ['Spoiler'],
  choose: { prefer: 'Use a spoiler for long text that most people skim: release notes, a review.', instead: [{ id: 'collapse', when: 'the content is hidden entirely.' }, { id: 'truncate', when: 'one line is cut short.' }] },
  examples: [{ id: 'release', title: 'Release notes', file: 'spoiler/Release.tsx', align: 'start' }],
  props: 'Spoiler',
  a11y: { roles: 'A real button with aria-expanded and aria-controls.', keys: [[['Enter', 'Space'], 'Shows more or less']], notes: ['The truncated text stays in the accessibility tree; only its height is limited.'] },
  motion: [],
  related: ['collapse', 'truncate'],
};

export default doc;
