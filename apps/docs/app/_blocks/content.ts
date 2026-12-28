/* Every block: the demo that previews it, and the library file a reader forks.
 * Read on the server. A block core adds needs an entry here before the site builds. */
export interface BlockDoc {
  /** Under app/_demos/. */
  demo: string;
  /** Under the repository's src/. */
  source: string;
  exportName: string;
  /** The preview frame's height at desktop width. */
  height: number;
  lead: string;
  /** How wide its page is drawn in the index's tile, where 640 doesn't suit it. */
  thumb?: number;
  /** What the tile shows, for a block that starts closed. */
  tile?: string;
  /** The block renders its own main (a shell), so its frame must not add one. */
  ownsMain?: boolean;
}

export const BLOCK_DOCS: Record<string, BlockDoc> = {
  'auth-block': { demo: 'blocks/Auth.tsx', source: 'components/AuthBlock/AuthBlock.tsx', exportName: 'AuthBlock', height: 640,
    lead: 'Sign in, register, reset and verify in one block, with one error message for every failure.' },
  'pricing-block': { demo: 'blocks/Pricing.tsx', source: 'components/PricingBlock/PricingBlock.tsx', exportName: 'PricingBlock', height: 620, thumb: 960,
    lead: 'Plan comparison where the recommended plan is stated in words, not only styled.' },
  'settings-block': { demo: 'blocks/Settings.tsx', source: 'components/SettingsBlock/SettingsBlock.tsx', exportName: 'SettingsBlock', height: 520,
    lead: 'Grouped preferences that save immediately or behind a save bar, and announce unsaved changes.' },
  'dashboard-shell': { demo: 'blocks/Dashboard.tsx', source: 'components/DashboardShell/DashboardShell.tsx', exportName: 'DashboardShell', height: 640, ownsMain: true, thumb: 1024,
    lead: 'An application shell laid out for a dashboard: header, sidebar and a grid of panels.' },
  'metrics-row': { demo: 'blocks/Metrics.tsx', source: 'components/MetricsRow/MetricsRow.tsx', exportName: 'MetricsRow', height: 260,
    lead: 'A named row of headline figures that wraps evenly and holds its shape while loading.' },
  'analytics-panel': { demo: 'blocks/Analytics.tsx', source: 'components/AnalyticsPanel/AnalyticsPanel.tsx', exportName: 'AnalyticsPanel', height: 460,
    lead: 'A titled panel for one chart and its controls, with its loading, empty and error states.' },
  'data-table-block': { demo: 'blocks/Orders.tsx', source: 'components/DataTableBlock/DataTableBlock.tsx', exportName: 'DataTableBlock', height: 620, thumb: 760,
    lead: 'A data table with its title, filters, bulk actions for a selection, and pages.' },
  'crud-form-block': { demo: 'blocks/CrudForm.tsx', source: 'components/CrudFormBlock/CrudFormBlock.tsx', exportName: 'CrudFormBlock', height: 640,
    lead: 'A create-or-edit form in sections, with an error summary and its saving states.' },
  'profile-block': { demo: 'blocks/Profile.tsx', source: 'components/ProfileBlock/ProfileBlock.tsx', exportName: 'ProfileBlock', height: 420,
    lead: 'A person’s profile: name, details and actions, editable in place.' },
  'activity-feed': { demo: 'blocks/Activity.tsx', source: 'components/ActivityFeed/ActivityFeed.tsx', exportName: 'ActivityFeed', height: 400,
    lead: 'Who did what, and when, newest first, announcing new events politely when live.' },
  'notification-centre': { demo: 'blocks/Notifications.tsx', source: 'components/NotificationCentre/NotificationCentre.tsx', exportName: 'NotificationCentre', height: 520,
    lead: 'Notifications grouped by day, marked read or unread one at a time or all together.' },
  'player-shell': { demo: 'blocks/Player.tsx', source: 'components/PlayerShell/PlayerShell.tsx', exportName: 'PlayerShell', height: 640,
    lead: 'A video or audio player with its title, description and a reorderable queue.' },
  'playlist-block': { demo: 'blocks/Playlist.tsx', source: 'components/PlaylistBlock/PlaylistBlock.tsx', exportName: 'PlaylistBlock', height: 360,
    lead: 'A queue of tracks, reordered by drag or keyboard, with the one playing marked.' },
  'storefront-block': { demo: 'blocks/Storefront.tsx', source: 'components/StorefrontBlock/StorefrontBlock.tsx', exportName: 'StorefrontBlock', height: 760, thumb: 960,
    lead: 'A catalogue page: filters, sorting, a result count and a grid of products.' },
  'product-detail-block': { demo: 'blocks/ProductDetail.tsx', source: 'components/ProductDetailBlock/ProductDetailBlock.tsx', exportName: 'ProductDetailBlock', height: 680, thumb: 960,
    lead: 'A product page: gallery, variants with their price and stock, and add to basket.' },
  'checkout-block': { demo: 'blocks/Checkout.tsx', source: 'components/CheckoutBlock/CheckoutBlock.tsx', exportName: 'CheckoutBlock', height: 760,
    lead: 'Address, delivery and payment as three steps, with the order summary beside them.' },
  'cart-drawer': { demo: 'blocks/Cart.tsx', source: 'components/CartDrawer/CartDrawer.tsx', exportName: 'CartDrawer', height: 560, tile: 'tiles/Cart.tsx',
    lead: 'The basket in a drawer, with quantities, the total and checkout.' },
  'onboarding-block': { demo: 'blocks/Onboarding.tsx', source: 'components/OnboardingBlock/OnboardingBlock.tsx', exportName: 'OnboardingBlock', height: 480, tile: 'tiles/Onboarding.tsx',
    lead: 'A short first-run tour that can be skipped at any step and says how it ended.' },
  'search-block': { demo: 'blocks/Search.tsx', source: 'components/SearchBlock/SearchBlock.tsx', exportName: 'SearchBlock', height: 520, tile: 'tiles/Search.tsx',
    lead: 'A search field with recent searches and suggestions, and the results with their count.' },
  'editor-block': { demo: 'blocks/Editor.tsx', source: 'components/EditorBlock/EditorBlock.tsx', exportName: 'EditorBlock', height: 420,
    lead: 'A document editor’s frame: toolbar, the editing surface and its save state.' },
};

export function blockDoc(id: string): BlockDoc {
  const doc = BLOCK_DOCS[id];
  if (!doc) throw new Error(`The block "${id}" has no entry in app/_blocks/content.ts`);
  return doc;
}

/* "Built from", read from the block's own imports. */
export function builtFrom(source: string): string[] {
  const ids = new Set<string>();
  for (const m of source.matchAll(/from '\.\.\/([A-Z]\w+)\/\1\.js'/g)) {
    ids.add(m[1]!.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase());
  }
  return [...ids];
}
