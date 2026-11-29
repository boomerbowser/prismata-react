import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One customer review: rating, title, text, author and date.',
  imports: ['Review'],
  choose: { prefer: 'Use reviews on product pages.', instead: [{ id: 'blockquote', when: 'it is a quotation, not a review.' }, { id: 'rating-summary', when: 'you summarise many.' }] },
  examples: [{ id: 'customer', title: 'A review', file: 'review/Customer.tsx', align: 'start',
    body: <><code className="inline">collapsible</code> shortens a long review with a control to read it all.</> }],
  props: 'Review',
  a11y: { roles: 'An article; the rating is text as well as stars.', keys: [], notes: [] },
  motion: [],
  related: ['rating-summary', 'rating'],
};

export default doc;
