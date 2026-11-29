import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A two-dimensional field for picking a colour by eye.',
  imports: ['ColorArea'],
  choose: { prefer: 'Use a colour area with a hue slider for open-ended picking.', instead: [{ id: 'color-swatch-picker', when: 'the colours are a fixed set.' }, { id: 'color-input', when: 'people type or paste a value.' }] },
  examples: [{ id: 'picker', title: 'With a hue slider', file: 'color-area/Picker.tsx', align: 'start',
    body: <><code className="inline">xChannel</code> and <code className="inline">yChannel</code> choose the axes; saturation and brightness by default.</> }],
  props: 'ColorArea',
  a11y: { roles: 'Two linked sliders, from React Aria, each announcing its own channel and value.', keys: [[['←', '→'], 'Steps the horizontal channel'], [['↑', '↓'], 'Steps the vertical channel'], [['Page Up', 'Page Down'], 'Steps by a larger amount']], notes: ['The thumb is Resin and keeps the picked colour in its disc.'] },
  motion: [],
  related: ['color-slider', 'color-wheel', 'color-input'],
};

export default doc;
