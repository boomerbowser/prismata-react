import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A strip that scrolls across, paused by hover or focus.',
  imports: ['Marquee'],
  choose: { prefer: 'Use a marquee sparingly, for a strip of short items that need not be read in full.', instead: [{ id: 'carousel', when: 'people should control the pace.' }, { id: 'group', when: 'the items fit.' }] },
  examples: [{ id: 'partners', title: 'Highlights', file: 'marquee/Partners.tsx', align: 'start',
    body: <>It is the one component whose default state is movement at rest, against Prismata’s rule, so it carries the rule’s conditions: it pauses on hover and focus, and under reduced motion it is one still copy. This site moves nothing until you ask, so here it starts with Play. Keep it rare.</> }],
  props: 'Marquee',
  a11y: { roles: 'A named region with a tab stop, so it can be paused without a pointer.', keys: [[['Tab'], 'Focuses the strip, which pauses it']], notes: ['Under reduced motion it renders one copy, not two.'] },
  motion: [],
  related: ['carousel', 'group'],
};

export default doc;
