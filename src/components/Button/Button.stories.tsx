import type { Meta, StoryObj } from '@storybook/react-vite';
import { ariaArgTypes } from '../../../.storybook/react-aria.js';
import type { ButtonProps } from './Button.js';
import { Button } from './Button.js';

/* Every story is reachable on every theme axis through the toolbar: six
   palettes, both modes, both densities, both directions, and reduced effects.
   Nothing here hard-codes an axis, so a reviewer can take any story anywhere. */
const meta = {
  title: 'Actions/Button',
  component: Button,
  /* The callbacks as actions, so the Actions panel shows what fired and with
     what. They are declared by hand because this Storybook uses `react-docgen`
     instead of `react-docgen-typescript` (see `.storybook/main.ts`), and
     react-docgen reads a component's own interface without resolving what it
     extends. Every callback here is inherited from a React Aria interface, so
     docgen sees none of them. Each was checked against the compiler. */
  argTypes: {
    ...ariaArgTypes<ButtonProps>({
      autoFocus: false,
      isDisabled: true,
      onFocusChange: false,
      onHoverChange: false,
      onPress: true,
    }),
  },
  parameters: {
    docs: {
      description: {
        component:
          'An action control, a pill in every variant. `shape="card"` is Prismata\'s one '
          + 'documented exception and keeps the content radius. Press and hover motion bind to '
          + 'press state instead of click, so a keyboard user gets the same feedback a pointer '
          + 'user does.\n\n'
          + 'Only `primary` and `secondary` are tinted. `primary` paints its '
          + 'Haze reading fill in `--pr-primary` with `--pr-on-primary` as the ink, inside the '
          + 'same glass rim every other control has. The colour is in the fill and not the '
          + 'perimeter, because a fill painted on the button itself sits behind the inset Haze '
          + 'layer and shows only as a ring. '
          + '`neutral` is the default (its 3.x name, `resin`, still works and warns once): the '
          + 'Resin shell with the neutral reading pad. `quiet` is '
          + 'the same shell with no pad at all, so the label sits directly on the material.\n\n'
          + '`secondary` paints the same fill in `--pr-secondary` with `--pr-on-secondary`: the '
          + 'palette\'s companion given tested tones (Prismata 3.1). It marks an action of the '
          + 'same kind as the primary and lower rank, such as "Save draft" beside "Publish"; a '
          + 'view still has one primary.',
      },
    },
  },
  args: { children: 'Save changes' },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {
  args: { variant: 'neutral' },
};

/** The Haze reading fill in `--pr-primary`, with `--pr-on-primary` as the ink:
 *  the palette's own tested pair, 4.74 to 10.31 against the rendered composite
 *  across all six palettes and both modes. */
export const Primary: Story = {
  args: { variant: 'primary' },
};

/** The same opaque fill in `--pr-secondary`, with `--pr-on-secondary` as the ink:
 *  the companion's tested pair, at least 4.5:1 in every palette and mode. For an
 *  action of lower rank beside the one primary. */
export const Secondary: Story = {
  args: { variant: 'secondary', children: 'Save draft' },
};


/** The whole Resin shell (rim, float shadow, sheen) and no reading pad, which
 *  makes it the only variant that is glass all the way through. The label reads
 *  against the material instead of a protected ground. The contrast margin is
 *  wide on Prismata's own foundation, but not over artwork. */
export const Quiet: Story = {
  args: { variant: 'quiet' },
};

/** The documented exception to pill geometry, for a button that reads as a surface. */
export const CardShaped: Story = {
  args: { shape: 'card' },
};

export const Disabled: Story = {
  args: { isDisabled: true },
};

/** Every variant together, so a geometry regression is visible. */
export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--pr-space)', flexWrap: 'wrap', alignItems: 'center' }}>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="neutral">Neutral</Button>
      <Button variant="quiet">Quiet</Button>
      <Button shape="card">Card shaped</Button>
      <Button isDisabled>Disabled</Button>
    </div>
  ),
};
