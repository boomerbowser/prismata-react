import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Code inline in text, or as a block with a copy control.',
  imports: ['Code'],
  choose: { prefer: 'Use code for identifiers in prose and short snippets.', instead: [{ id: 'code-block', when: 'the snippet is long, has a filename or needs a language.' }, { id: 'kbd', when: 'it is a key to press.' }] },
  examples: [{ id: 'snippet', title: 'Inline and block', file: 'code/Snippet.tsx', align: 'start' }],
  props: 'Code',
  a11y: { roles: 'A real code element, inside a pre as a block.', keys: [[['Tab'], 'Reaches a scrollable block and its copy button']], notes: ['A block is a tab stop so it can be scrolled by keyboard; an inline fragment is not.'] },
  motion: [],
  related: ['code-block', 'kbd', 'copy-button'],
};

export default doc;
