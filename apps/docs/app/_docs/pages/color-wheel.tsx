import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A hue chosen round a circle.',
  imports: ['ColorWheel'],
  choose: { prefer: 'Use a colour wheel when hue is the main choice.', instead: [{ id: 'color-slider', when: 'a straight track fits better.' }] },
  examples: [{ id: 'hue', title: 'Hue', file: 'color-wheel/Hue.tsx' }],
  props: 'ColorWheel',
  a11y: { roles: 'role slider in degrees, wrapping at 360.', keys: [[['←', '→', '↑', '↓'], 'Steps the hue']], notes: [] },
  motion: [],
  related: ['color-slider', 'color-area', 'angle-slider'],
};

export default doc;
