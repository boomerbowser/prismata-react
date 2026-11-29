import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The headings of levels two to six: Title, by another name.',
  imports: ['Title'],
  choose: { prefer: 'Use Title for headings within a page.', instead: [{ id: 'display', when: 'it is the view’s title.' }] },
  examples: [{ id: 'outline', title: 'An outline', file: 'heading/Outline.tsx', align: 'start',
    body: <>The catalogue lists Heading separately; the library ships one component, Title, with a different default.</> }],
  props: 'Title',
  a11y: { roles: 'A real heading at level.', keys: [], notes: ['The level is structure, never chosen for size.'] },
  motion: [],
  related: ['title', 'display'],
};

export default doc;
