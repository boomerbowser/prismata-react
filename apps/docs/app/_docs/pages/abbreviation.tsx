import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'An abbreviation whose expansion is reachable by keyboard as well as pointer.',
  imports: ['Abbr'],
  choose: { prefer: 'Use Abbr the first time an abbreviation appears.', instead: [{ id: 'tooltip', when: 'you describe a control.' }] },
  examples: [{ id: 'wcag', title: 'WCAG', file: 'abbreviation/Wcag.tsx' }],
  props: 'Abbr',
  a11y: { roles: 'A real abbr with a title, focusable so the expansion is reachable without a pointer.', keys: [[['Tab'], 'Focuses it, showing the expansion']], notes: [] },
  motion: [],
  related: ['tooltip', 'text'],
};

export default doc;
