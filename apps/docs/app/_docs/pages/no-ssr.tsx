import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Defers its children to the browser, showing a fallback on the server.',
  imports: ['NoSsr'],
  choose: { prefer: 'Use NoSsr for the few things that cannot render on a server: a canvas, a viewport measurement, the time now.', instead: [{ id: 'skeleton', when: 'the data is loading, which is a different wait.' }] },
  examples: [{ id: 'chart', title: 'A fallback of the final size', file: 'no-ssr/Chart.tsx',
    body: <>Give it real content or a skeleton, and reserve the final size so nothing shifts. See the <a href="/guides/ssr/">Server rendering guide</a>.</> }],
  props: 'NoSsr',
  a11y: { roles: 'No role.', keys: [], notes: ['A null fallback leaves a hole, which is all a reader gets on a slow connection.'] },
  motion: [],
  related: ['ssr-provider', 'skeleton', 'aspect-ratio'],
};

export default doc;
