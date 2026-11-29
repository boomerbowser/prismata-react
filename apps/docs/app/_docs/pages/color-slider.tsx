import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One channel of a colour on a track: hue, saturation, brightness, lightness or alpha.',
  imports: ['ColorSlider'],
  choose: { prefer: 'Use colour sliders to adjust one channel, often beside a colour area.', instead: [{ id: 'color-wheel', when: 'hue is chosen round a circle.' }] },
  examples: [{ id: 'channels', title: 'Hue and alpha', file: 'color-slider/Channels.tsx', align: 'start' }],
  props: 'ColorSlider',
  a11y: { roles: 'role slider naming its channel, with the value in that channel’s units.', keys: [[['←', '→'], 'Steps the channel'], [['Home', 'End'], 'Goes to the ends']], notes: [] },
  motion: [],
  related: ['color-area', 'color-wheel'],
};

export default doc;
