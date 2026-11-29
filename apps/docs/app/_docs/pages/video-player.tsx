import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A native video with Prismata’s controls, captions and settings.',
  imports: ['VideoPlayer'],
  choose: { prefer: 'Use the video player for any video people watch on the page.', instead: [{ id: 'audio-player', when: 'it is sound only.' }, { id: 'media-controls', when: 'you drive your own media element.' }] },
  examples: [{ id: 'harbour', title: 'With captions', file: 'video-player/Harbour.tsx', align: 'start',
    body: <>Tracks are ordinary track elements. The caption style the reader picks (larger, or on a solid backing) is kept for every player they open. A short test clip from the library’s fixtures.</> }],
  props: 'VideoPlayer',
  a11y: { roles: 'A native video underneath. Every control is a named button; the scrubber is a slider announcing time; settings are menus of radio items.', keys: [[['Space', 'K'], 'Plays or pauses when the player has focus'], [['←', '→'], 'Skips back or forward by skipBy seconds'], [['M'], 'Mutes'], [['C'], 'Turns captions on or off'], [['F'], 'Full screen'], [['<', '>'], 'Slower or faster playback']], notes: ['Shortcuts never trap focus.', 'The captions state is announced when it changes.'] },
  motion: [],
  related: ['audio-player', 'media-controls'],
};

export default doc;
