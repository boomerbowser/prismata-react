import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One row that measures itself and moves what does not fit into a menu.',
  imports: ['OverflowList'],
  choose: { prefer: 'Use an overflow list for a row of tabs, filters or actions whose count can outgrow its space.', instead: [{ id: 'group', when: 'wrapping onto a second line is fine.' }, { id: 'command-bar', when: 'the row is a set of commands.' }] },
  examples: [{ id: 'sections', title: 'Into a menu', file: 'overflow-list/Sections.tsx', align: 'start',
    body: <><code className="inline">renderOverflow</code> receives the hidden items and their count. Say the count in the trigger, so it is clear how much is behind it.</> }],
  props: 'OverflowList',
  a11y: { roles: 'The row has no role of its own; the trigger is a menu button from MenuTrigger.', keys: [[['Enter', 'Space'], 'Opens the overflow menu'], [['↑', '↓'], 'Moves through the hidden items']], notes: ['Hidden items stay reachable through the menu, never removed.'] },
  motion: [],
  related: ['group', 'command-bar', 'menu'],
};

export default doc;
