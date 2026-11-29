import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Paints the document with the provider’s resolved foundation.',
  imports: ['GlobalStyles'],
  choose: { prefer: 'Render GlobalStyles once inside your root provider, so the page behind your app matches it.', instead: [{ id: 'theme-provider', when: 'only a region is themed.' }] },
  examples: [{ id: 'document', title: 'A whole document', file: 'global-styles/Document.tsx', frame: true, minHeight: 220,
    body: <>Prismata’s reset lives in core’s stylesheet; this copies the scope’s resolved values onto the root, which a stylesheet cannot do. It restores the page on unmount.</> }],
  props: 'GlobalStyles',
  a11y: { roles: 'Renders nothing visible.', keys: [], notes: ['It never changes focus visibility or motion preferences.'] },
  motion: [],
  related: ['theme-provider'],
};

export default doc;
