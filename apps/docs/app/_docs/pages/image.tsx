import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'An image that reserves its shape before it loads, with a fallback if it fails.',
  imports: ['Image'],
  choose: { prefer: 'Use an image for photographs and illustrations in content.', instead: [{ id: 'image-list', when: 'several images form a set.' }, { id: 'avatar', when: 'it is a person.' }] },
  examples: [{ id: 'photo', title: 'Loaded, and failed', file: 'image/Photo.tsx', align: 'start',
    body: <><code className="inline">ratio</code> holds the space, so nothing jumps. The second source does not exist, so its fallback shows. Photograph by Tony Naccarato on Unsplash.</> }],
  props: 'Image',
  a11y: { roles: 'A native img carrying the alt it is given, including an empty one for decoration.', keys: [], notes: ['alt is required, so a meaningful image is never unnamed by accident.'] },
  motion: [{ recipe: 'media-in', marks: 'Plays when the picture has decoded, never before.', live: 'image/Photo.tsx' }],
  related: ['image-list', 'aspect-ratio', 'lightbox'],
};

export default doc;
