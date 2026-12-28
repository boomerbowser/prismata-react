import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A bounded region that scrolls, with Prismata’s scrollbar and edge fades.',
  imports: ['ScrollArea'],
  choose: {
    prefer: 'Use a scroll area when a part of the page must keep a fixed height: a log, a long list in a panel.',
    instead: [{ id: 'virtualizer', when: 'there are thousands of rows.' }],
  },
  examples: [{ id: 'changelog', title: 'Fixed height with fades', file: 'scroll-area/Changelog.tsx', align: 'start',
    body: <>The fades show there is more beyond the edge and disappear at each end. <code className="inline">axis</code> chooses the direction. Size the area with <code className="inline">style</code> or <code className="inline">className</code>, and pad what scrolls with <code className="inline">viewportClassName</code>.</> }],
  props: 'ScrollArea',
  a11y: { roles: 'A plain scrolling region. Give it tabIndex 0, role region and a name when nothing inside it can take focus, so a keyboard can scroll it.', keys: [[['↑', '↓'], 'Scrolls when the area has focus'], [['Page Up', 'Page Down'], 'Scrolls by a page']], notes: ['The fades are drawn by a mask, never over the text itself.'] },
  motion: [],
  related: ['virtualizer', 'affix'],
};

export default doc;
