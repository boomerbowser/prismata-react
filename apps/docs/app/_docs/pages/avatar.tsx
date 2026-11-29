import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A person shown by photo, initials or an icon.',
  imports: ['Avatar'],
  choose: { prefer: 'Use an avatar beside a person’s name, or alone where it identifies them.', instead: [{ id: 'avatar-group', when: 'several people share a row.' }, { id: 'theme-icon', when: 'it represents a thing, not a person.' }] },
  examples: [{ id: 'people', title: 'Initials and sizes', file: 'avatar/People.tsx',
    body: <>The initials come from the first and last name. With <code className="inline">src</code> it shows the photo, and falls back to the initials if the photo fails to load.</> }],
  props: 'Avatar',
  a11y: { roles: 'Named by name when it identifies someone; hidden from assistive technology when the name is already beside it.', keys: [], notes: ['The image itself is presentational; the name is the text.'] },
  motion: [],
  related: ['avatar-group', 'authored-bubble'],
};

export default doc;
