import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Columns that pack items of unequal height without stretching them.',
  imports: ['Masonry'],
  choose: { prefer: 'Use masonry for notes, images or cards whose heights vary and should not leave gaps.', instead: [{ id: 'simple-grid', when: 'items share a height, or rows should line up.' }] },
  examples: [{ id: 'notes', title: 'Unequal cards', file: 'masonry/Notes.tsx', align: 'start',
    body: <><code className="inline">columns</code> applies on narrow screens and <code className="inline">columnsMd</code> from the medium breakpoint.</> }],
  props: 'Masonry',
  a11y: { roles: 'A list when as="ul" and the items are a set; otherwise presentational.', keys: [], notes: ['Reading order runs down each column, so keep related items in source order.'] },
  motion: [],
  related: ['simple-grid', 'grid', 'gallery'],
};

export default doc;
