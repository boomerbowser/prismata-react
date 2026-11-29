import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Prismata’s Mirage layer, dimming and diffusing what is behind.',
  imports: ['Scrim'],
  choose: { prefer: 'Use a scrim only to build your own blocking layer; Dialog and Drawer already draw theirs.', instead: [{ id: 'dialog', when: 'you need a modal decision.' }, { id: 'loading-overlay', when: 'a region is loading.' }] },
  examples: [{ id: 'behind', title: 'A paused region', file: 'scrim/Behind.tsx', minHeight: 240, align: 'start',
    body: <>It is fixed to the viewport; the frame here contains it.</> }],
  props: 'Scrim',
  a11y: { roles: 'Not a focus target. What it covers must be made inert by the layer you build.', keys: [], notes: ['Dismiss on click only when dismissal is safe.'] },
  motion: [],
  related: ['dialog', 'loading-overlay', 'drawer'],
};

export default doc;
