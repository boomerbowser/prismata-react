import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A heading whose level follows the outline and whose size follows the type scale.',
  imports: ['Title'],
  choose: { prefer: 'Use Title for every heading you write.', instead: [{ id: 'display', when: 'it is the one large title of a view.' }, { id: 'lead', when: 'it is an introductory paragraph, not a heading.' }] },
  examples: [{ id: 'levels', title: 'Levels and steps', file: 'title/Levels.tsx', align: 'start',
    body: <><code className="inline">level</code> is the document structure; <code className="inline">step</code> changes only the size, so a smaller look never means skipping a level. Headings are balanced by default.</> }],
  props: 'Title',
  a11y: { roles: 'A real h1 to h6 at level.', keys: [], notes: ['Choose the level from the outline, then the step for size.'] },
  motion: [],
  related: ['heading', 'display', 'text', 'lead'],
};

export default doc;
