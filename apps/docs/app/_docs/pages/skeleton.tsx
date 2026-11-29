import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'The shape of content that is still loading, replaced in place when it arrives.',
  imports: ['Skeleton', 'SkeletonBox'],
  choose: { prefer: 'Use a skeleton when you know the shape of what is coming, so the page does not jump.', instead: [{ id: 'loader', when: 'the shape is unknown.' }] },
  examples: [{ id: 'profile', title: 'Profile', file: 'skeleton/Profile.tsx', align: 'start',
    body: <>Compose the placeholder from <code className="inline">SkeletonBox</code> shapes: text, title, block or circle.</> }],
  props: ['Skeleton', 'SkeletonBox'],
  a11y: { roles: 'The shapes are hidden; what is loading is announced exactly once.', keys: [], notes: ['The real content takes the same place, so nothing shifts.'] },
  motion: [{ recipe: 'skeleton-sweep', marks: 'A sweep on the Haze fill while loading, never on text; skeleton-resolve replaces it.', live: 'skeleton/Profile.tsx' }],
  related: ['loader', 'no-ssr', 'loading-overlay'],
};

export default doc;
