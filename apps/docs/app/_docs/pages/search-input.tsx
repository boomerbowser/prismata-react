import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A search field with a leading icon and a clear control.',
  imports: ['SearchInput'],
  choose: { prefer: 'Use a search input to filter or search content.', instead: [{ id: 'combobox', when: 'the answer is chosen from suggestions.' }, { id: 'command-palette', when: 'people are running commands.' }] },
  examples: [{ id: 'search', title: 'Search', file: 'search-input/Search.tsx', align: 'start',
    body: <><code className="inline">isLoading</code> announces that a search is running. <code className="inline">landmark</code> wraps it in a search landmark when it is the page’s main search.</> }],
  props: 'SearchInput',
  a11y: { roles: 'A searchbox from React Aria’s SearchField. No landmark unless landmark is set.', keys: [[['Esc'], 'Clears the field'], [['Enter'], 'Submits the search']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'Focus rings appear for keyboard focus only.'] },
  motion: [],
  related: ['combobox', 'autocomplete', 'command-palette', 'search-block'],
};

export default doc;
