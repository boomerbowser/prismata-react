import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A screen that failed, saying what failed and what to try.',
  imports: ['ErrorScreen'],
  choose: { prefer: 'Use an error screen when a whole view cannot load.', instead: [{ id: 'alert', when: 'part of the page failed.' }, { id: 'not-found-screen', when: 'the address does not exist.' }] },
  examples: [{ id: 'failed', title: 'A service failure', file: 'error-screen/Failed.tsx', frame: true, minHeight: 360,
    body: <>The code is shown, but never on its own: the title and text say what happened.</> }],
  props: 'ErrorScreen',
  a11y: { roles: 'role alert, with a heading at headingLevel (h1 by default).', keys: [], notes: [] },
  motion: [],
  related: ['offline-screen', 'not-found-screen', 'result'],
};

export default doc;
