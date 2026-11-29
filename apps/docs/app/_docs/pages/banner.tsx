import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A message about the whole application, across the top of it.',
  imports: ['Banner'],
  choose: { prefer: 'Use a banner for something that concerns the whole product: a trial ending, an outage.', instead: [{ id: 'alert', when: 'it concerns one page or task.' }, { id: 'toast', when: 'it confirms an action.' }] },
  examples: [{ id: 'trial', title: 'Trial ending', file: 'banner/Trial.tsx', align: 'start' }],
  props: 'Banner',
  a11y: { roles: 'role status by default; role alert when urgent.', keys: [[['Tab'], 'Reaches its action and dismiss control']], notes: ['After dismissal, focus goes where returnFocusTo says.'] },
  motion: [],
  related: ['alert', 'toast'],
};

export default doc;
