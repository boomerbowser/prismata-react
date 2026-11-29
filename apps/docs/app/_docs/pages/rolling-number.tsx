import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A number whose digits roll to a new value.',
  imports: ['RollingNumber'],
  choose: { prefer: 'Use a rolling number for a live figure that changes while people watch.', instead: [{ id: 'statistic', when: 'the figure is static.' }] },
  examples: [{ id: 'counter', title: 'Counter', file: 'rolling-number/Counter.tsx',
    body: <><code className="inline">format</code> takes Intl.NumberFormat options; the digits and the announcement use the same formatting.</> }],
  props: 'RollingNumber',
  a11y: { roles: 'The digits are hidden; the value is announced once it settles, named by description.', keys: [], notes: ['Under reduced motion it changes at once and is announced at once.'] },
  motion: [],
  related: ['statistic', 'stat-card'],
};

export default doc;
