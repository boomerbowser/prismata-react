import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A preview that opens when the pointer rests on a link, or it is focused.',
  imports: ['HoverCard'],
  choose: { prefer: 'Use a hover card to preview a person or page behind a link.', instead: [{ id: 'tooltip', when: 'it is one line.' }, { id: 'popover', when: 'it should open on press.' }] },
  examples: [{ id: 'profile', title: 'A person', file: 'hover-card/Profile.tsx', minHeight: 220,
    body: <>It waits <code className="inline">openDelay</code> before opening, so passing over does nothing, and stays while the pointer travels into it.</> }],
  props: 'HoverCard',
  a11y: { roles: 'The trigger keeps its own name; the card is supplementary.', keys: [[['Tab'], 'Focusing the trigger opens it'], [['Esc'], 'Closes it']], notes: ['It never holds the only route to an action.'] },
  motion: [],
  related: ['tooltip', 'popover'],
};

export default doc;
