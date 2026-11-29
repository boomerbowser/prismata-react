import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A link to the main content, shown when it receives keyboard focus.',
  imports: ['SkipLink'],
  choose: { prefer: 'Put one skip link first in every page with navigation before its content.', instead: [{ id: 'visually-hidden', when: 'it is text, not a link.' }] },
  examples: [{ id: 'page', title: 'In a page', file: 'skip-link/Page.tsx', frame: true, minHeight: 260, ownsMain: true,
    body: <>Click inside the preview and press Tab. This site has one too: press Tab at the top of any page. The target needs <code className="inline">tabIndex={'{-1}'}</code> so it can take focus.</> }],
  props: 'SkipLink',
  a11y: { roles: 'A real link to #targetId, hidden until focused, then shown on Haze.', keys: [[['Tab'], 'Focuses the link first'], [['Enter'], 'Moves focus to the content']], notes: [] },
  motion: [],
  related: ['visually-hidden', 'app-shell'],
};

export default doc;
