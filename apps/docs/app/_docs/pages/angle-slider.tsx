import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'An angle set on a dial, wrapping round at 360 degrees.',
  imports: ['AngleSlider'],
  choose: { prefer: 'Use an angle slider for a direction or rotation.', instead: [{ id: 'knob', when: 'the value has ends rather than wrapping.' }, { id: 'slider', when: 'the value is linear.' }] },
  examples: [{ id: 'direction', title: 'Gradient angle', file: 'angle-slider/Direction.tsx' }],
  props: 'AngleSlider',
  a11y: { roles: 'role slider with aria-valuenow in degrees and a text equivalent.', keys: [[['←', '→', '↑', '↓'], 'Steps the angle, wrapping past 360'], [['Home', 'End'], 'Goes to the minimum or maximum']], notes: [] },
  motion: [{ recipe: 'slider-step', marks: 'The value label settles as it changes.', live: 'angle-slider/Direction.tsx' }],
  related: ['knob', 'slider'],
};

export default doc;
