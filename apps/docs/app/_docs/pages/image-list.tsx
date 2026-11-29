import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A named grid of images, each with its own alt text and optional caption.',
  imports: ['ImageList'],
  choose: { prefer: 'Use an image list for a set of pictures shown together.', instead: [{ id: 'gallery', when: 'people open them large.' }, { id: 'carousel', when: 'they are browsed one at a time.' }] },
  examples: [{ id: 'places', title: 'Places', file: 'image-list/Places.tsx', align: 'start',
    body: <>With <code className="inline">href</code> the whole tile is a link. Photographs by Christopher Sardegna, Tony Naccarato, Austin Neill and Margaret Barley on Unsplash.</> }],
  props: 'ImageList',
  a11y: { roles: 'A real named list of figures.', keys: [[['Tab'], 'Moves between linked tiles']], notes: ['Caption and alt text are different things, and both are kept.', 'An empty alt leaves a decorative image decorative.'] },
  motion: [],
  related: ['gallery', 'image', 'carousel'],
};

export default doc;
