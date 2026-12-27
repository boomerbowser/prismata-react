import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Blocks a region while it reloads, and says why.',
  imports: ['LoadingOverlay'],
  choose: { prefer: 'Use a loading overlay when a region’s current content must not be used while it refreshes.', instead: [{ id: 'skeleton', when: 'the region is loading for the first time.' }, { id: 'loader', when: 'nothing needs blocking.' }] },
  examples: [{ id: 'panel', title: 'Refreshing a panel', file: 'loading-overlay/Panel.tsx', align: 'start',
    body: <>The content stays visible through the overlay, so people keep their place.</> }],
  props: 'LoadingOverlay',
  a11y: { roles: 'The blocked region is inert, so focus cannot enter it; the reason is announced.', keys: [], notes: [] },
  motion: [],
  related: ['loader', 'skeleton', 'scrim'],
};

export default doc;
