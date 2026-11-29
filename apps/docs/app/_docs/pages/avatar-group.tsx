import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A row of avatars with a count of the rest.',
  imports: ['AvatarGroup'],
  choose: { prefer: 'Use an avatar group for the people on a document, team or thread.', instead: [{ id: 'list', when: 'each person needs their own details.' }] },
  examples: [{ id: 'team', title: 'Three shown, two more', file: 'avatar-group/Team.tsx',
    body: <>The overflow is announced, not implied. <code className="inline">overflowDescription</code> words it when “2 more” is not right.</> }],
  props: 'AvatarGroup',
  a11y: { roles: 'One named list; each person keeps their name.', keys: [], notes: ['No overflow chip when everyone fits.'] },
  motion: [],
  related: ['avatar', 'badge'],
};

export default doc;
