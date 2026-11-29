import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Moves through pages of results: previous, next and numbered pages.',
  imports: ['Pagination'],
  choose: {
    prefer: 'Use pagination when people need to reach a particular page or come back to one.',
    instead: [{ id: 'virtualizer', when: 'one long scroll serves better than pages.' }],
  },
  examples: [{ id: 'pages', title: 'Twelve pages', file: 'pagination/Pages.tsx',
    body: <>The first and last pages are always offered; <code className="inline">siblings</code> sets how many pages show beside the current one. A gap of one page shows that page rather than an ellipsis.</> }],
  props: 'Pagination',
  a11y: { roles: 'A named navigation landmark. Every control is named (“Page 5”, never a bare number); the current page has aria-current="page".', keys: [[['Tab'], 'Moves between pages'], [['Enter', 'Space'], 'Goes to the page']],
    notes: ['Previous and Next are disabled at the ends rather than removed.', 'The ellipsis is not announced as something to press.'] },
  motion: [],
  related: ['data-table', 'stepper'],
};

export default doc;
