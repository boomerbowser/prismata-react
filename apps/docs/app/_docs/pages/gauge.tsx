import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One measurement on a dial, with its status in words.',
  imports: ['Gauge'],
  choose: { prefer: 'Use a gauge for a live reading against a known range: load, temperature.', instead: [{ id: 'progress', when: 'it is progress toward done.' }, { id: 'kpi-tile', when: 'it is measured against a target.' }] },
  examples: [{ id: 'basic', title: 'With a status', file: 'gauge/Basic.tsx' }],
  props: 'Gauge',
  a11y: { roles: 'A meter with its value and status as text.', keys: [], notes: ['The status is a word, never colour alone.'] },
  motion: [],
  related: ['ring-progress', 'semi-circle-progress', 'kpi-tile'],
};

export default doc;
