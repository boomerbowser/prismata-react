import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Marks every match of a query in a string.',
  imports: ['Highlight'],
  choose: { prefer: 'Use Highlight on search results and filtered lists.', instead: [{ id: 'mark', when: 'you mark one phrase by hand.' }] },
  examples: [{ id: 'search', title: 'Live query', file: 'highlight/Search.tsx', align: 'start',
    body: <><code className="inline">query</code> can be several terms; matching ignores case unless told not to.</> }],
  props: 'Highlight',
  a11y: { roles: 'Text with mark elements; the sentence still reads as one string.', keys: [], notes: [] },
  motion: [{ recipe: 'highlight', marks: 'A new match plays a brief cue as it appears.', live: 'highlight/Search.tsx' }],
  related: ['mark', 'search-input'],
};

export default doc;
