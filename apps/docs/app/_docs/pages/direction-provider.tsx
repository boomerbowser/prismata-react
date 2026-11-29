import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Sets the reading direction, and the locale, for part of the page.',
  imports: ['DirectionProvider'],
  choose: { prefer: 'Use a direction provider for a region in another script than the page.', instead: [{ id: 'theme-provider', when: 'you are setting direction for the whole app; the provider takes direction too.' }] },
  examples: [{ id: 'rtl', title: 'Right to left', file: 'direction-provider/Rtl.tsx', align: 'start',
    body: <>Layout uses logical properties throughout, so mirroring needs nothing else. A <code className="inline">locale</code> also sets React Aria’s formatting.</> }],
  props: 'DirectionProvider',
  a11y: { roles: 'Sets a real dir attribute and lang.', keys: [], notes: ['Arrow keys follow the direction in tabs, sliders and lists.'] },
  motion: [],
  related: ['theme-provider'],
};

export default doc;
