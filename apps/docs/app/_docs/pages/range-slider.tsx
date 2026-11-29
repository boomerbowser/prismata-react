import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A span on a range, set by two thumbs.',
  imports: ['RangeSlider'],
  choose: { prefer: 'Use a range slider to filter by a span: a price band, a date range in days.', instead: [{ id: 'slider', when: 'one value is enough.' }] },
  examples: [{ id: 'price', title: 'Price span', file: 'range-slider/Price.tsx', align: 'start' }],
  props: 'RangeSlider',
  a11y: { roles: 'Two sliders in one group, each named by its bound (startLabel and endLabel, Minimum and Maximum by default).', keys: [[['Tab'], 'Moves between the two thumbs'], [['←', '→'], 'Steps the focused thumb'], [['Home', 'End'], 'Goes to that thumb’s limit']], notes: ['A thumb cannot pass the other.'] },
  motion: [{ recipe: 'slider-step', marks: 'The value labels settle as they change.', live: 'range-slider/Price.tsx' }],
  related: ['slider', 'filter-panel', 'number-input'],
};

export default doc;
