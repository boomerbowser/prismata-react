import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'An introductory paragraph, set a step larger.',
  imports: ['Lead'],
  choose: { prefer: 'Use Lead for the one sentence or two under a page or section title.', instead: [{ id: 'title', when: 'it is a heading.' }] },
  examples: [{ id: 'intro', title: 'Under a title', file: 'lead/Intro.tsx', align: 'start' }],
  props: 'Lead',
  a11y: { roles: 'A paragraph, not a heading.', keys: [], notes: [] },
  motion: [],
  related: ['title', 'display', 'text'],
};

export default doc;
