import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Rows on Haze, each a link, a button or plain text.',
  imports: ['List', 'ListItem'],
  choose: { prefer: 'Use a list for a set of similar rows: invoices, messages, files.', instead: [{ id: 'table', when: 'each row has several columns to compare.' }, { id: 'description-list', when: 'it is terms and values.' }] },
  examples: [{ id: 'rows', title: 'Links and actions', file: 'list/Rows.tsx', align: 'start',
    body: <>A row with <code className="inline">href</code> is a link, so it can open in a new tab; with <code className="inline">onPress</code> it is a button. A trailing action stays outside the row’s own control.</> }],
  props: ['List', 'ListItem'],
  a11y: { roles: 'A real ul, or ol when ordered. Rows render the element their interaction means.', keys: [[['Tab'], 'Moves between interactive rows'], [['Enter'], 'Follows or activates a row']], notes: ['An empty list shows its empty state instead of nothing.'] },
  motion: [{ recipe: 'list-in', marks: 'A row that arrives plays list-in; rows present on first render do not.', live: 'list/Rows.tsx' }],
  related: ['table', 'description-list', 'card'],
};

export default doc;
