import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'An icon set on a tinted tile, beside the text it illustrates.',
  imports: ['ThemeIcon'],
  choose: { prefer: 'Use a theme icon to mark a feature or category next to its name.', instead: [{ id: 'icon-button', when: 'it is pressed.' }, { id: 'avatar', when: 'it represents a person.' }] },
  examples: [{ id: 'features', title: 'Primary, secondary and surface', file: 'theme-icon/Features.tsx', align: 'start',
    body: <>The secondary variant takes the palette’s tested secondary soft pair.</> }],
  props: 'ThemeIcon',
  a11y: { roles: 'Hidden from assistive technology, because the text beside it says the same. Given a label, it is an image with that name.', keys: [], notes: ['It is never a control.'] },
  motion: [],
  related: ['avatar', 'icon-button'],
};

export default doc;
