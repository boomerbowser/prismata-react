/* Authored documentation for the components written out in full so far.
 *
 * Plain content, read by the component page on the server. Each example names
 * its demo file under app/_demos/; the page reads that file from disk and shows
 * it beside the running demo (app/_docs/live.tsx), so the source shown is the
 * source that runs. Everything else on the page, the facts strip, the props
 * tables, the surfaces and the motion figures, is read from core and the
 * library, not written here. A component without an entry gets the generated
 * page. */
import type { ReactNode } from 'react';

export interface Example { id: string; title: string; body?: ReactNode; /** Under app/_demos/. */ file: string; align?: 'center' | 'start' }
export interface DocModule {
  /** One sentence under the title. */
  lead: string;
  /** Which export(s) the page documents, for the import line. */
  imports: string[];
  /** When to reach for it, and what to use instead. Short. */
  choose: { prefer: string; instead: { id: string; when: string }[] };
  /** Whether app/_docs/live.tsx has a props playground for it. */
  playground?: boolean;
  examples: Example[];
  /** props.generated.json key. */
  props: string;
  a11y: { roles: string; keys: [string[], string][]; notes: string[] };
  /** Each recipe with the live specimen (app/_docs/live.tsx) that plays it. */
  motion: { recipe: string; marks: string; live: string }[];
  related: string[];
  storybook: string;
}

export const DOCS: Record<string, DocModule> = {
  button: {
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
      { recipe: 'press', marks: 'Press and release: a short squash on the Resin control that settles with the press spring.', live: 'press' },
      { recipe: 'hover', marks: 'Light follows the pointer across the surface. Fine pointers only; keyboard focus is immediate.', live: 'press' },
    ],
    related: ['icon-button', 'button-group', 'split-button', 'copy-button', 'anchor'],
    storybook: 'actions-button',
  },

  tabs: {
    lead: 'Switches between views of the same subject, one panel at a time.',
    imports: ['Tabs'],
    choose: {
      prefer: 'Use Tabs when the panels are peers and a reader compares them.',
      instead: [
        { id: 'segmented-control', when: 'the choice filters or changes one view rather than replacing it.' },
        { id: 'accordion', when: 'a reader needs several sections open at once.' },
        { id: 'stepper', when: 'the panels are steps that must be done in order.' },
      ],
    },
    examples: [
      { id: 'basic', title: 'Basic', file: 'tabs/Basic.tsx', align: 'start',
        body: <>Selection is weight and the primary fill, on one pill that travels between tabs. It is never an underline rail.</> },
      { id: 'vertical', title: 'Vertical', file: 'tabs/Vertical.tsx', align: 'start',
        body: <>For settings with more sections than fit across. The arrow keys follow the orientation.</> },
      { id: 'disabled-tab', title: 'Disabled tab, visible label', file: 'tabs/Disabled.tsx', align: 'start',
        body: <><code className="inline">labelVisible</code> shows the list’s name above it, so it names the list by reference rather than by aria-label.</> },
    ],
    props: 'Tabs',
    a11y: {
      roles: 'tablist, tab and tabpanel, from React Aria. Each panel is labelled by its tab.',
      keys: [
        [['←', '→'], 'Moves between tabs (↑ ↓ when vertical)'],
        [['Home'], 'First tab'], [['End'], 'Last tab'],
        [['Tab'], 'Leaves the tab list for the panel'],
      ],
      notes: [
        'Selection follows focus. aria-selected and the hidden state change before any motion starts.',
        'A disabled tab is skipped by the arrow keys and announced as unavailable.',
      ],
    },
    motion: [
      { recipe: 'selection-travel', marks: 'The one pill behind the selected tab travels to the new tab. With reduced motion it is placed there at once.', live: 'travel' },
      { recipe: 'tab-in', marks: 'The new panel arrives after its state is set.', live: 'travel' },
    ],
    related: ['segmented-control', 'accordion', 'stepper', 'navigation-menu'],
    storybook: 'navigation-tabs-and-breadcrumbs',
  },

  'radio-group': {
    lead: 'One choice from a short list, all of it visible.',
    imports: ['RadioGroup', 'Radio'],
    choose: {
      prefer: 'Use a radio group for two to six options a reader should compare before choosing.',
      instead: [
        { id: 'select', when: 'there are more than six options, or space is short.' },
        { id: 'segmented-control', when: 'the choice switches a view immediately.' },
        { id: 'checkbox-group', when: 'more than one option can be chosen.' },
      ],
    },
    examples: [
      { id: 'basic', title: 'Basic', file: 'radio-group/Basic.tsx', align: 'start' },
      { id: 'horizontal', title: 'Horizontal', file: 'radio-group/Horizontal.tsx', align: 'start' },
      { id: 'invalid', title: 'Description and error', file: 'radio-group/Invalid.tsx', align: 'start',
        body: <>The message is joined to the group, not to a radio, so it is read once when the group is reached.</> },
    ],
    props: 'RadioGroup',
    a11y: {
      roles: 'radiogroup with radio children, from React Aria. The group’s label names it.',
      keys: [[['↑', '↓'], 'Moves to and selects the previous or next radio'], [['Tab'], 'Enters the group on the selected radio, then leaves it']],
      notes: ['Only the selected radio is a Tab stop.', 'A selected radio keeps a visible non-colour mark.'],
    },
    motion: [{ recipe: 'check', marks: 'The indicator confirms the new choice and keeps a non-colour state.', live: 'radio' }],
    related: ['checkbox-group', 'segmented-control', 'select', 'switch'],
    storybook: 'inputs-choice',
  },
};
