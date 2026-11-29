import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Copies a value and confirms it in place.',
  imports: ['CopyButton'],
  choose: {
    prefer: 'Use a copy button beside a value people paste elsewhere: a command, a key, a link.',
    instead: [{ id: 'button', when: 'the action does something other than copy.' }],
  },
  examples: [
    { id: 'install', title: 'Beside its value', file: 'copy-button/Install.tsx',
      body: <>Say what is copied in <code className="inline">label</code>. The button reads <code className="inline">copiedLabel</code> for two seconds after a successful copy, then returns.</> },
  ],
  props: 'CopyButton',
  a11y: {
    roles: 'A native button. A polite status region says what was copied.',
    keys: [[['Enter'], 'Copies the value'], [['Space'], 'Copies the value']],
    notes: ['The confirmation is text, announced once, never colour alone.', 'When the clipboard refuses, the button claims nothing.'],
  },
  motion: [{ recipe: 'copy-confirm', marks: 'Plays only after the clipboard write succeeds, with the text confirmation.', live: 'copy-button/Install.tsx' }],
  related: ['button', 'code-block', 'code'],
};

export default doc;
