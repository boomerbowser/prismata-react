import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A score shown as symbols, with the value always in text.',
  imports: ['Rating'],
  choose: { prefer: 'Use a rating to collect or show a score out of a small maximum.', instead: [{ id: 'rating-summary', when: 'you show the spread of many reviews.' }, { id: 'slider', when: 'the scale is long or continuous.' }] },
  examples: [{ id: 'rate', title: 'Interactive and read-only', file: 'rating/Rate.tsx', align: 'start',
    body: <>Read-only, it is text with a visible value and not a control. <code className="inline">formatValue</code> words the value.</> }],
  props: 'Rating',
  a11y: { roles: 'A radio group with one tab stop when interactive; plain text when read-only.', keys: [[['←', '→'], 'Changes the score'], [['Tab'], 'Enters and leaves the group']], notes: ['The value is always shown in text, never symbols alone.'] },
  motion: [{ recipe: 'selection', marks: 'The chosen symbols settle in.', live: 'rating/Rate.tsx' }],
  related: ['rating-summary', 'review', 'radio-group'],
};

export default doc;
