import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A box that holds its shape before what it contains has loaded.',
  imports: ['AspectRatio'],
  choose: {
    prefer: 'Use an aspect ratio around images, video, maps and embeds, so the page does not jump when they arrive.',
    instead: [{ id: 'image', when: 'it is a single image; Image already reserves its ratio.' }],
  },
  examples: [{ id: 'media', title: 'Sixteen by nine', file: 'aspect-ratio/Media.tsx',
    body: <><code className="inline">ratio</code> takes a number or a CSS ratio such as <code className="inline">'16 / 9'</code>, the default. <code className="inline">clip</code> crops content that overflows.</> }],
  props: 'AspectRatio',
  a11y: { roles: 'Presentational.', keys: [], notes: [] },
  motion: [],
  related: ['image', 'video-player', 'no-ssr'],
};

export default doc;
