import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The average rating, how many there are, and how they spread.',
  imports: ['RatingSummary'],
  choose: { prefer: 'Use a rating summary above a product’s reviews.', instead: [{ id: 'rating', when: 'it is one rating.' }] },
  examples: [{ id: 'summary', title: 'A hundred and twenty-eight ratings', file: 'rating-summary/Summary.tsx',
    body: <><code className="inline">distribution</code> counts from one star up. Each bar is labelled.</> }],
  props: 'RatingSummary',
  a11y: { roles: 'A named region stating the average and the count in words.', keys: [], notes: [] },
  motion: [],
  related: ['review', 'rating'],
};

export default doc;
