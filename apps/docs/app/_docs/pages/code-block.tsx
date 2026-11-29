import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A block of code on Haze, scrollable, with its language and a copy button.',
  imports: ['CodeBlock'],
  choose: { prefer: 'Use a code block for snippets of more than a line.', instead: [{ id: 'code', when: 'it is inline or one short line.' }, { id: 'json-input', when: 'people edit it.' }] },
  examples: [{ id: 'install', title: 'With a filename', file: 'code-block/Install.tsx', align: 'start',
    body: <>It has no syntax colouring of its own; this site adds a small one from core’s text roles. After a successful copy it plays copy-confirm with the text confirmation.</> }],
  props: 'CodeBlock',
  a11y: { roles: 'A named, focusable region holding pre and code. The language is announced; the copy button says what it copied.', keys: [[['Tab'], 'Focuses the block, then the copy button'], [['←', '→'], 'Scrolls a focused block sideways']], notes: [] },
  motion: [],
  related: ['code', 'copy-button', 'json-input'],
};

export default doc;
