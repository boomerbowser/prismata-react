import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Progress drawn as an arc, with its value written beside it.',
  imports: ['SemiCircleProgress'],
  choose: { prefer: 'Use a semi-circle for a quota or allowance shown prominently.', instead: [{ id: 'progress', when: 'a bar fits.' }, { id: 'gauge', when: 'it is a measurement with bands.' }] },
  examples: [{ id: 'quota', title: 'Quota', file: 'semi-circle-progress/Quota.tsx' }],
  props: 'SemiCircleProgress',
  a11y: { roles: 'role progressbar with the value as text on screen too.', keys: [], notes: [] },
  motion: [],
  related: ['progress', 'ring-progress', 'gauge'],
};

export default doc;
