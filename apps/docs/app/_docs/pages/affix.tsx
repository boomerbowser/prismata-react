import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Keeps an element in view once the page scrolls past it.',
  imports: ['Affix'],
  choose: { prefer: 'Use an affix for a control people need while reading a long page: a save bar, a filter row.', instead: [{ id: 'app-bar', when: 'it is the view’s header.' }] },
  examples: [{ id: 'pinned', title: 'Pins at an offset', file: 'affix/Pinned.tsx', align: 'start',
    body: <>Pinned in the window, not the frame: scroll this page and it follows below the header. A placeholder holds its place, so nothing jumps.</> }],
  props: 'Affix',
  a11y: { roles: 'No role of its own.', keys: [], notes: ['It must not cover the focused element or the last content of the page.', 'onChange reports only real changes between inline and pinned.'] },
  motion: [],
  related: ['app-bar', 'scroll-area', 'floating-action'],
};

export default doc;
