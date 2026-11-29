import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A text area for JSON that reports parse errors in words.',
  imports: ['JsonInput'],
  choose: { prefer: 'Use a JSON input for configuration or payloads people paste and edit.', instead: [{ id: 'code-block', when: 'the JSON is only shown.' }] },
  examples: [{ id: 'config', title: 'Payload', file: 'json-input/Config.tsx', align: 'start',
    body: <>With <code className="inline">formattable</code> a Format button re-indents it. It validates when you leave the field, not on every keystroke, because JSON is invalid for most of the time it is being typed. <code className="inline">onValidChange</code> receives the parsed value only when it parses.</> }],
  props: 'JsonInput',
  a11y: { roles: 'A native textarea with its label; the parse error is associated with it by aria-describedby.', keys: [[['Tab'], 'Leaves the field, which checks it']], notes: ['The error is text, stating where the JSON failed.'] },
  motion: [],
  related: ['textarea', 'code-block'],
};

export default doc;
