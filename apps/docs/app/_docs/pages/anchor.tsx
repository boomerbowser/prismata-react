import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A text link that goes somewhere, underlined at rest.',
  imports: ['Anchor'],
  choose: {
    prefer: 'Use an anchor for a destination: another page, a section, an external site.',
    instead: [{ id: 'button', when: 'it performs an action. A link navigates; a button acts.' }, { id: 'nav-link', when: 'it is a destination in navigation.' }],
  },
  examples: [{ id: 'inline', title: 'Inline and external', file: 'anchor/Inline.tsx',
    body: <><code className="inline">isExternal</code> opens a new tab safely, shows a decorative icon and tells a screen reader that it opens a new tab.</> }],
  props: 'Anchor',
  a11y: { roles: 'A native a element with an href, from React Aria’s useLink.', keys: [[['Enter'], 'Follows the link']],
    notes: ['It is underlined at rest, not only on hover, so it is a link without colour.', 'The underline clears descenders by core’s published offset.'] },
  motion: [],
  related: ['nav-link', 'button', 'breadcrumbs'],
};

export default doc;
