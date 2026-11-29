import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Swaps every translucent surface inside it for its opaque form.',
  imports: ['ReducedEffects'],
  choose: { prefer: 'Use it to honour a product setting for reduced transparency in part of the page.', instead: [{ id: 'theme-provider', when: 'it applies to the whole app; set effects="opaque" there.' }] },
  examples: [{ id: 'opaque', title: 'On and off', file: 'reduced-effects/Opaque.tsx',
    body: <>The operating system’s reduced transparency and forced colours apply anyway; this adds the product’s own preference.</> }],
  props: 'ReducedEffects',
  a11y: { roles: 'No role.', keys: [], notes: ['Opaque surfaces keep their geometry and hierarchy; only the optics change.'] },
  motion: [],
  related: ['theme-provider', 'scrim'],
};

export default doc;
