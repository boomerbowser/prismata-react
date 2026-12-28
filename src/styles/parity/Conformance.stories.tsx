import type { Meta, StoryObj } from '@storybook/react-vite';
/* A stylesheet, which the package gives no types for. */
// @ts-expect-error -- a side-effect import of CSS
import '@prismata/core/fidelity';
import styles from './Conformance.module.scss';
import { Button, type ButtonVariant } from '../../components/Button/Button.js';
import { Skeleton, SkeletonBox } from '../../components/Skeleton/Skeleton.js';
import { OverlayWash } from '../../overlays/OverlayWash.js';
import { PrismataProvider } from '../../theme/PrismataProvider.js';
import type { PrismataOverlay } from '../../theme/types.js';

/* The scenes `scripts/verify-conformance.ts` measures against the Sketch baseline (B-7).
 *
 * The first is the panel of the board Button / All palettes in document 04: 1020 by
 * 580 of Plastic, two discs, and each variant at rest, hovered and pressed. The
 * places and widths are the board's. Sketch rounds a label's frame up to a whole
 * point, which moves a button's far end by up to a point, so each button is held to
 * the board's width: the check is about material and not about type.
 */
const meta = {
  title: 'Materials/Conformance',
  parameters: {
    prismata: {
      density: 'comfortable', direction: 'ltr', atmosphere: 100, translucency: 35, elevation: 125, radius: 28,
      ground: 'plastic',
    },
    docs: {
      description: {
        component:
          'The scenes `verify-conformance` measures against the Sketch baseline: the button in every '
          + 'palette, the loading ring and the skeleton, and the five overlays.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const VARIANTS: { variant: ButtonVariant; label: string; top: number; width: number }[] = [
  { variant: 'neutral', label: 'Continue', top: 100, width: 124 },
  { variant: 'primary', label: 'Save changes', top: 196, width: 159 },
  { variant: 'secondary', label: 'Share', top: 292, width: 97 },
  { variant: 'quiet', label: 'Cancel', top: 388, width: 105 },
  { variant: 'danger', label: 'Delete', top: 484, width: 102 },
];
const STATES = [
  { name: 'default', left: 140 },
  { name: 'hover', state: 'convex', left: 360 },
  { name: 'pressed', state: 'dipped', left: 580 },
] as const;

function Panel(): React.JSX.Element {
  return (
    <div className={`pr-plastic ${styles['panel']}`} data-conformance="panel">
      <span className={styles['disc']} style={{ left: 220, top: 120, width: 160, height: 160, background: 'var(--pr-decorative)' }} />
      <span className={styles['disc']} style={{ left: 690, top: 350, width: 140, height: 140, background: 'var(--pr-companion)' }} />
      {VARIANTS.map(({ variant, label, top, width }) => STATES.map((s) => (
        <Button
          key={`${variant} ${s.name}`}
          variant={variant}
          data-v={variant}
          data-s={s.name}
          {...('state' in s ? { state: s.state } : {})}
          style={{ position: 'absolute', left: s.left, top, width, paddingInline: 0 }}
        >
          {label}
        </Button>
      )))}
    </div>
  );
}

export const Buttons: Story = { render: () => <Panel /> };

/** The same panel with the glass bent, for the comparison with the board's pixels. */
export const FullGlass: Story = {
  render: () => <PrismataProvider fidelity="full"><Panel /></PrismataProvider>,
};

export const Waiting: Story = {
  render: () => (
    <div className={styles['waiting']}>
      <Button isPending>Saving</Button>
      <Skeleton loading label="Loading the summary" placeholder={<><SkeletonBox /><SkeletonBox width="60%" /></>} />
    </div>
  ),
};

const OVERLAYS: PrismataOverlay[] = ['glimmer', 'reverie', 'oasis', 'aura', 'sky'];
export const Overlays: Story = {
  render: () => (
    <div className={styles['overlays']}>
      {OVERLAYS.map((overlay) => (
        <div key={overlay} className={`pr-plastic ${styles['page']}`} data-conformance={overlay}><OverlayWash overlay={overlay} /></div>
      ))}
    </div>
  ),
};
