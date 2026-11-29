import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A track of slides moved with previous and next, never on its own.',
  imports: ['Carousel'],
  choose: { prefer: 'Use a carousel for a few related items people browse in order, such as product photos.', instead: [{ id: 'image-list', when: 'everything should be visible at once.' }, { id: 'gallery', when: 'people open images large.' }] },
  examples: [{ id: 'coast', title: 'Photographs', file: 'carousel/Coast.tsx', align: 'start',
    body: <>It never autoplays. Photographs by Paul Jarvis, Austin Neill and Tyler Wanlass on Unsplash.</> }],
  props: 'Carousel',
  a11y: { roles: 'A named group that says it is a carousel. Each slide is in its set (“2 of 4”); indicators are buttons, the current one marked.', keys: [[['Tab'], 'Reaches the track, the arrows and the indicators'], [['←', '→'], 'Scrolls the track when it has focus'], [['Enter', 'Space'], 'Goes to a slide from its indicator']], notes: ['The step buttons are disabled at the ends, not hidden.', 'The track moves; slides never animate on their own.'] },
  motion: [{ recipe: 'carousel-next', marks: 'The track glides to the next slide; carousel-previous goes back.', live: 'carousel/Coast.tsx' }],
  related: ['image-list', 'gallery', 'image'],
};

export default doc;
