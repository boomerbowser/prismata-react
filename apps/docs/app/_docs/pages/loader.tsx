import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Says that something is loading, and what.',
  imports: ['Loader'],
  choose: { prefer: 'Use a loader for short waits with no measure of progress.', instead: [{ id: 'progress', when: 'you know how far it has got.' }, { id: 'skeleton', when: 'you know the shape of what is coming.' }, { id: 'loading-overlay', when: 'a region is blocked while it loads.' }] },
  examples: [{ id: 'variants', title: 'Spinner, dots, bars and pulse', file: 'loader/Variants.tsx',
    body: <>The label is always there; <code className="inline">hideLabel</code> only hides it visually. It plays only while work is pending.</> }],
  props: 'Loader',
  a11y: { roles: 'role status, not a progressbar, carrying its label.', keys: [], notes: ['Under reduced motion it stops turning and stays legible.'] },
  motion: [{ recipe: 'activity-turn', marks: 'Turns only while an operation is genuinely pending.', live: 'loader/Variants.tsx' }],
  related: ['progress', 'skeleton', 'loading-overlay'],
};

export default doc;
