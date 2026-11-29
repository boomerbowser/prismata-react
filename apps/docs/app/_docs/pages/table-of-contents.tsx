import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The headings of a document, with the one in view marked.',
  imports: ['TableOfContents'],
  choose: { prefer: 'Use a table of contents beside a long document, such as this page’s own rail.', instead: [{ id: 'nav-link', when: 'the entries are other pages.' }] },
  examples: [{ id: 'on-this-page', title: 'On this page', file: 'table-of-contents/OnThisPage.tsx', align: 'start',
    body: <>Pair it with <code className="inline">useHeadingInView</code> to set <code className="inline">activeId</code> as the reader scrolls. With <code className="inline">onNavigate</code> you handle the jump; without it the link follows its fragment.</> }],
  props: 'TableOfContents',
  a11y: { roles: 'A named navigation landmark holding an ordered list of links. The active entry has aria-current="location".', keys: [[['Tab'], 'Moves between entries'], [['Enter'], 'Jumps to the heading']],
    notes: ['Indentation starts from the shallowest level present, not from h1.', 'A modified click (to open a new tab) is left to the browser.'] },
  motion: [],
  related: ['nav-link', 'anchor'],
};

export default doc;
