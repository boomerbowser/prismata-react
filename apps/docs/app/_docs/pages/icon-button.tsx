import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'An action shown as one icon, with a label that is its only name.',
  imports: ['IconButton'],
  choose: {
    prefer: 'Use an icon button in a toolbar or beside content, where the glyph is familiar: favourite, edit, more.',
    instead: [
      { id: 'button', when: 'the action needs words to be understood.' },
      { id: 'close-button', when: 'it dismisses the thing it sits on.' },
      { id: 'floating-action', when: 'it is the one persistent action of the screen.' },
    ],
  },
  examples: [
    { id: 'variants', title: 'Quiet, Resin and circular', file: 'icon-button/Variants.tsx',
      body: <>Quiet is the default for toolbars. The icon stays 24px while the target is 44px, so a row of them stays light.</> },
    { id: 'toggle', title: 'Toggle', file: 'icon-button/Toggle.tsx',
      body: <><code className="inline">isSelected</code> makes it a toggle with <code className="inline">aria-pressed</code>. Leave it out on an ordinary action.</> },
  ],
  props: 'IconButton',
  a11y: {
    roles: 'A native button from React Aria’s useButton. Its accessible name is label; the icon is aria-hidden. A toggle adds aria-pressed.',
    keys: [[['Enter'], 'Activates the button'], [['Space'], 'Activates the button']],
    notes: [
      'label is required, because an icon has no text to be named by.',
      'The visible icon stays 24px; the press target is 44 by 44 pixels.',
      'A button that is not a toggle reports no pressed state at all.',
    ],
  },
  motion: [{ recipe: 'press', marks: 'A short squash on press that settles with the press spring.', live: 'icon-button/Variants.tsx' }],
  related: ['button', 'close-button', 'button-group', 'floating-action'],
};

export default doc;
