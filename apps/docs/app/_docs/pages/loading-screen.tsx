import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A whole view waiting for its first content.',
  imports: ['LoadingScreen'],
  choose: { prefer: 'Use a loading screen while a view’s first data loads.', instead: [{ id: 'skeleton', when: 'part of the view is loading.' }, { id: 'loading-overlay', when: 'loaded content is refreshing.' }] },
  examples: [{ id: 'waiting', title: 'With a placeholder', file: 'loading-screen/Waiting.tsx', frame: true, minHeight: 240 }],
  props: 'LoadingScreen',
  a11y: { roles: 'A region with aria-busy; the wait is announced once.', keys: [], notes: [] },
  motion: [],
  related: ['skeleton', 'loader'],
};

export default doc;
