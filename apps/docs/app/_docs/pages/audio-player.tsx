import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A native audio element with Prismata’s controls on Haze.',
  imports: ['AudioPlayer'],
  choose: { prefer: 'Use the audio player for podcasts, recordings and voice notes.', instead: [{ id: 'video-player', when: 'there is a picture.' }] },
  examples: [{ id: 'episode', title: 'An episode', file: 'audio-player/Episode.tsx', align: 'start',
    body: <>An eight-second test tone from the library’s fixtures.</> }],
  props: 'AudioPlayer',
  a11y: { roles: 'A real audio element. The scrubber is a slider announcing time, not a progress bar.', keys: [[['Space'], 'Plays or pauses from the play button'], [['←', '→'], 'Moves the scrubber when focused']], notes: [] },
  motion: [],
  related: ['video-player', 'media-controls'],
};

export default doc;
