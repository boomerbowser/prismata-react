import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Typography for authored content: headings, paragraphs, lists, links and edits.',
  imports: ['Prose'],
  choose: { prefer: 'Wrap any block of authored HTML or Markdown output in Prose.', instead: [{ id: 'text', when: 'it is one paragraph in an interface.' }] },
  examples: [{ id: 'article', title: 'Release notes', file: 'prose/Article.tsx', align: 'start',
    body: <>Every reading block on this site is Prose. Insertions are underlined, deletions struck through, highlights filled: each differs in shape, not only colour.</> }],
  props: 'Prose',
  a11y: { roles: 'No role of its own; it styles the real elements inside.', keys: [], notes: ['ins, del, mark, u and s are each their own element.'] },
  motion: [],
  related: ['text', 'blockquote', 'code-block'],
};

export default doc;
