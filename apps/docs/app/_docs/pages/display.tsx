import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The one large title of a view.',
  imports: ['Display'],
  choose: { prefer: 'Use Display once per view, for its main title.', instead: [{ id: 'title', when: 'it is any other heading.' }] },
  examples: [{ id: 'hero', title: 'A view title', file: 'display/Hero.tsx',
    body: <>It is a Title at the display step, and the h1 unless the page says otherwise. Here it is a level 2, because this page has its own h1.</> }],
  props: 'Title',
  a11y: { roles: 'A real heading, h1 by default.', keys: [], notes: ['Exactly one per view.'] },
  motion: [],
  related: ['title', 'lead', 'gradient-text'],
};

export default doc;
