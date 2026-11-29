import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A value on a range, dragged or stepped, with the value shown.',
  imports: ['Slider'],
  choose: { prefer: 'Use a slider when an approximate value on a known range is enough: volume, opacity, size.', instead: [{ id: 'number-input', when: 'the exact number matters.' }, { id: 'range-slider', when: 'people choose a span with two ends.' }] },
  examples: [{ id: 'volume', title: 'Formatted value', file: 'slider/Volume.tsx', align: 'start',
    body: <>The value is announced with its unit, not only shown. <code className="inline">valueText</code> words it yourself.</> }],
  props: 'Slider',
  a11y: { roles: 'A group holding a slider input, from React Aria, announcing its bounds and value.', keys: [[['←', '→', '↑', '↓'], 'Steps the value'], [['Page Up', 'Page Down'], 'Steps by a larger amount'], [['Home', 'End'], 'Goes to the minimum or maximum']], notes: ['The thumb is at least 44px to press.'] },
  motion: [{ recipe: 'slider-step', marks: 'The value label settles as it changes; the value itself updates at once.', live: 'slider/Volume.tsx' }],
  related: ['range-slider', 'number-input', 'angle-slider'],
};

export default doc;
