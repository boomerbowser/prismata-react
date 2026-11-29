import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Two versions of a picture, split by a divider you drag.',
  imports: ['ImageCompare'],
  choose: { prefer: 'Use image compare to show a before and after: an edit, a restoration.', instead: [{ id: 'image-list', when: 'the images are separate things.' }] },
  examples: [{ id: 'grade', title: 'Greyscale and colour', file: 'image-compare/Grade.tsx', align: 'start',
    body: <>Photograph by Margaret Barley on Unsplash.</> }],
  props: 'ImageCompare',
  a11y: { roles: 'The divider is a real slider with a percentage value. Each picture keeps its own description.', keys: [[['←', '→'], 'Moves the divider'], [['Home', 'End'], 'Shows all of one side']], notes: [] },
  motion: [],
  related: ['image', 'slider'],
};

export default doc;
