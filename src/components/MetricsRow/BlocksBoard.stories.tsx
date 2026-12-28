import { composeStories, type Meta, type StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import * as MetricsRowStories from '../MetricsRow/MetricsRow.stories.js';
import * as AnalyticsPanelStories from '../AnalyticsPanel/AnalyticsPanel.stories.js';
import * as DataTableBlockStories from '../DataTableBlock/DataTableBlock.stories.js';
import * as CrudFormBlockStories from '../CrudFormBlock/CrudFormBlock.stories.js';
import * as SettingsBlockStories from '../SettingsBlock/SettingsBlock.stories.js';
import * as AuthBlockStories from '../AuthBlock/AuthBlock.stories.js';
import * as ProfileBlockStories from '../ProfileBlock/ProfileBlock.stories.js';
import * as ActivityFeedStories from '../ActivityFeed/ActivityFeed.stories.js';
import * as NotificationCentreStories from '../NotificationCentre/NotificationCentre.stories.js';
import * as PlayerShellStories from '../PlayerShell/PlayerShell.stories.js';
import * as PlaylistBlockStories from '../PlaylistBlock/PlaylistBlock.stories.js';
import * as StorefrontBlockStories from '../StorefrontBlock/StorefrontBlock.stories.js';
import * as ProductDetailBlockStories from '../ProductDetailBlock/ProductDetailBlock.stories.js';
import * as CheckoutBlockStories from '../CheckoutBlock/CheckoutBlock.stories.js';
import * as PricingBlockStories from '../PricingBlock/PricingBlock.stories.js';
import * as EditorBlockStories from '../EditorBlock/EditorBlock.stories.js';
import { MetricsRow } from './MetricsRow.js';

/* Every block's own stories on one page, in the board's order (10 Blocks and screens), so the
   page can't say one thing and the block's documentation another. The dashboard shell, the
   cart drawer, onboarding and search take the whole window, and keep to their own pages. */
const meta = {
  title: 'Blocks/The board',
  component: MetricsRow,
  parameters: {
    /* One block in several states is one name several times, which no product's page has. */
    a11y: { config: { rules: [{ id: 'landmark-unique', enabled: false }] } },
    docs: { description: { component: 'The category as the baseline draws it, in the board\'s order (10 Blocks and screens). `DashboardShell`, `CartDrawer`, `OnboardingBlock` and `SearchBlock` take the whole window, so they are on their own pages.' } },
  },
} satisfies Meta<typeof MetricsRow>;

export default meta;
type Story = StoryObj;

const Row = ({ title, width, children }: { title: string; width: number; children: ReactNode }): React.JSX.Element => (
  <section style={{ display: 'grid', gap: 16 }}>{/* prismata-allow-literal: this page's own layout */}
    <h2 style={{ margin: 0, fontSize: 'var(--pr-text-caption-size)' }}>{title}</h2>
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${width}px), 1fr))`, alignItems: 'start', gap: 32 }}>{children}</div>{/* prismata-allow-literal: as above */}
  </section>
);

const metricsRow = composeStories(MetricsRowStories);
const analyticsPanel = composeStories(AnalyticsPanelStories);
const dataTableBlock = composeStories(DataTableBlockStories);
const crudFormBlock = composeStories(CrudFormBlockStories);
const settingsBlock = composeStories(SettingsBlockStories);
const authBlock = composeStories(AuthBlockStories);
const profileBlock = composeStories(ProfileBlockStories);
const activityFeed = composeStories(ActivityFeedStories);
const notificationCentre = composeStories(NotificationCentreStories);
const playerShell = composeStories(PlayerShellStories);
const playlistBlock = composeStories(PlaylistBlockStories);
const storefrontBlock = composeStories(StorefrontBlockStories);
const productDetailBlock = composeStories(ProductDetailBlockStories);
const checkoutBlock = composeStories(CheckoutBlockStories);
const pricingBlock = composeStories(PricingBlockStories);
const editorBlock = composeStories(EditorBlockStories);

const ROWS: [title: string, width: number, states: ComponentType[]][] = [
  ['Metrics row', 560, [metricsRow.Default, metricsRow.Loading, metricsRow.NothingChosen]],
  ['Analytics panel', 440, [analyticsPanel.Default, analyticsPanel.Loading, analyticsPanel.NothingToChart, analyticsPanel.Failed]],
  ['Data table block', 560, [dataTableBlock.Default, dataTableBlock.Loading, dataTableBlock.Empty, dataTableBlock.Selecting, dataTableBlock.Failed]],
  ['CRUD form block', 560, [crudFormBlock.AtRest, crudFormBlock.Validating, crudFormBlock.Submitting, crudFormBlock.Saved, crudFormBlock.Failed]],
  ['Settings block', 560, [settingsBlock.AtRest, settingsBlock.Dirty, settingsBlock.Saving, settingsBlock.Saved]],
  ['Auth block', 440, [authBlock.SignIn, authBlock.Submitting, authBlock.Failed, authBlock.Locked]],
  ['Profile block', 560, [profileBlock.AtRest, profileBlock.Editing, profileBlock.Saving]],
  ['Activity feed', 560, [activityFeed.AtRest, activityFeed.Loading, activityFeed.Empty, activityFeed.Live]],
  ['Notification centre', 560, [notificationCentre.AllRead, notificationCentre.Unread, notificationCentre.Empty]],
  ['Player shell', 560, [playerShell.Video, playerShell.Audio]],
  ['Playlist block', 560, [playlistBlock.AtRest, playlistBlock.Playing, playlistBlock.Reordering]],
  ['Storefront block', 1152, [storefrontBlock.AtRest, storefrontBlock.Loading, storefrontBlock.Empty, storefrontBlock.Filtering]],
  ['Product detail block', 1152, [productDetailBlock.AtRest, productDetailBlock.Unavailable, productDetailBlock.Adding]],
  ['Checkout block', 560, [checkoutBlock.Address, checkoutBlock.Validating, checkoutBlock.Submitting, checkoutBlock.WithErrors]],
  ['Pricing block', 560, [pricingBlock.AtRest, pricingBlock.Recommended]],
  ['Editor block', 560, [editorBlock.AtRest, editorBlock.Dirty, editorBlock.Saving, editorBlock.Saved]],
];

export const EveryState: Story = {
  name: 'Every state, as the board',
  render: () => (
    <div style={{ display: 'grid', gap: 48 }}>{/* prismata-allow-literal: as above */}
      {ROWS.map(([title, width, states]) => (
        <Row key={title} title={title} width={width}>
          {states.map((State, index) => <div key={index}><State /></div>)}
        </Row>
      ))}
    </div>
  ),
};
