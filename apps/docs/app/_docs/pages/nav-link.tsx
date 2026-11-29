import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A destination in navigation, marked when it is the current page.',
  imports: ['NavLink'],
  choose: {
    prefer: 'Use nav links in a sidebar, rail or menu of destinations.',
    instead: [{ id: 'anchor', when: 'the link sits in running text.' }, { id: 'tabs', when: 'the choice switches a view in place.' }],
  },
  examples: [{ id: 'list', title: 'With the current page', file: 'nav-link/List.tsx', align: 'start',
    body: <><code className="inline">isCurrent</code> sets aria-current="page" and draws the dot; the label also takes weight, so the mark is not colour alone. <code className="inline">trailing</code> holds a count without becoming part of the name. When the current page changes, its mark settles in with core’s selection recipe.</> }],
  props: 'NavLink',
  a11y: { roles: 'A native link. The current one carries aria-current="page", never aria-selected.', keys: [[['Enter'], 'Follows the link']],
    notes: ['The icon is decoration; the label is the name.', 'The current page is never marked with a check.'] },
  motion: [],
  related: ['nav-rail', 'anchor', 'dock', 'table-of-contents'],
};

export default doc;
