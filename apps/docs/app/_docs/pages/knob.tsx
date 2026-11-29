import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A dial with two ends, for a level.',
  imports: ['Knob'],
  choose: { prefer: 'Use a knob for a level in a compact control panel, such as audio gain.', instead: [{ id: 'angle-slider', when: 'the value wraps round.' }, { id: 'slider', when: 'there is room for a track.' }] },
  examples: [{ id: 'gain', title: 'Gain', file: 'knob/Gain.tsx',
    body: <>The angle slider’s dial without the wrap: it stops at its ends.</> }],
  props: 'AngleSlider',
  a11y: { roles: 'role slider with the value as text from formatValue.', keys: [[['←', '→', '↑', '↓'], 'Steps the value'], [['Home', 'End'], 'Goes to the minimum or maximum']], notes: [] },
  motion: [{ recipe: 'slider-step', marks: 'The value label settles as it changes.', live: 'knob/Gain.tsx' }],
  related: ['angle-slider', 'slider'],
};

export default doc;
