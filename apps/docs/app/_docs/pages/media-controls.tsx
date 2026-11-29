import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Play, scrub, skip and volume, for media you drive yourself.',
  imports: ['MediaControls'],
  choose: { prefer: 'Use media controls for a custom player: a slideshow, a WebGL scene, a third-party stream.', instead: [{ id: 'video-player', when: 'it is a video element.' }] },
  examples: [{ id: 'custom', title: 'Your own state', file: 'media-controls/Custom.tsx', align: 'start' }],
  props: 'MediaControls',
  a11y: { roles: 'Named buttons; play and pause are one toggle with a pressed state; the scrubber is a slider announcing time.', keys: [[['Enter', 'Space'], 'Activates a control'], [['←', '→'], 'Moves the scrubber']], notes: [] },
  motion: [],
  related: ['video-player', 'audio-player'],
};

export default doc;
