import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'An action. A pill in every variant, with one primary per view.',
  imports: ['Button'],
  choose: {
    prefer: 'Use Button for an action that happens here: save, send, open a dialog.',
    instead: [
      { id: 'anchor', when: 'it goes somewhere else. A link navigates; a button acts.' },
      { id: 'icon-button', when: 'the action is a familiar glyph in a toolbar.' },
      { id: 'split-button', when: 'one main action has a few close variations.' },
    ],
  },
  playground: true,
  examples: [
    { id: 'variants', title: 'Variants', file: 'button/Variants.tsx',
      body: <><code className="inline">primary</code> and <code className="inline">secondary</code> are tinted, each with its palette’s tested pair. A view has one primary; secondary marks an action of the same kind and lower rank beside it, and is never more saturated than the primary. <code className="inline">resin</code> is the default.</> },
    { id: 'card-shaped', title: 'Card-shaped', file: 'button/CardShape.tsx',
      body: <>The one exception to pills. It keeps the content radius, for a choice that reads as a surface rather than an action.</> },
    { id: 'toggle', title: 'Toggle', file: 'button/Toggle.tsx',
      body: <><code className="inline">isSelected</code> makes it a toggle with <code className="inline">aria-pressed</code>. Leave it out entirely on an ordinary action: <code className="inline">false</code> would announce a state.</> },
    { id: 'disabled', title: 'Disabled', file: 'button/Disabled.tsx' },
  ],
  props: 'Button',
  a11y: {
    roles: 'A native button element with role button, from React Aria’s useButton. Toggles add aria-pressed.',
    keys: [[['Enter'], 'Activates the button'], [['Space'], 'Activates the button on release']],
    notes: [
      'Press feedback follows press state, not click, so keyboard and pointer users see the same motion.',
      'Focus rings appear for keyboard focus only, never on a mouse click.',
      'A disabled button stays in the accessibility tree and is skipped by Tab.',
    ],
  },
  motion: [
    { recipe: 'press', marks: 'Press and release: a short squash on the Resin control that settles with the press spring.', live: 'button/Press.tsx' },
    { recipe: 'hover', marks: 'Light follows the pointer across the surface. Fine pointers only; keyboard focus is immediate.', live: 'button/Press.tsx' },
  ],
  related: ['icon-button', 'button-group', 'split-button', 'copy-button', 'anchor'],
  storybook: 'actions-button',
};

export default doc;
