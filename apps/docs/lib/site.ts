/* The site's information architecture, read from the installed @prismata/core
 * at build time. Server only: the client never sees the catalogue itself.
 *
 * Only server components and scripts/site-index.ts import this file. The script
 * writes the navigation and search models below to files the browser downloads
 * once. They are not handed to the client as props: Next writes a layout's
 * props into every page it exports, and these made each of 349 pages about
 * half a megabyte larger.
 *
 * Deliberately absent: the catalogue's `parity` field. It is an internal
 * measure and never reaches a page or the browser (Meridian, 26 November
 * 2026). It is dropped here, at the door, before anything is passed to a
 * client component, and scripts/check-parity.ts fails the build if the
 * exported site contains it. */
import catalogue from '@prismata/core/catalogue' with { type: 'json' };
import surfaceRecipes from '@prismata/core/surface-recipes' with { type: 'json' };
import libraryRegistry from '@prismata/core/libraries' with { type: 'json' };
import families from './families.json' with { type: 'json' };
import exportsList from './exports.generated.json' with { type: 'json' };
import propsGenerated from './props.generated.json' with { type: 'json' };

export interface Entry {
  id: string;
  name: string;
  anatomy: string;
  states: string[];
  material: string;
  surface: string[];
  geometry: string;
  semantics: string;
  prismata: string;
  product: string;
  status?: string;
  reason?: string;
}

interface Category { id: string; name: string; description: string; components: (Entry & { parity?: unknown })[] }

const categories = (catalogue as unknown as { categories: Category[] }).categories;
export const coreVersion = (catalogue as unknown as { version: string }).version;

const strip = ({ parity: _internal, ...rest }: Entry & { parity?: unknown }): Entry => rest;

/* The catalogue records two entries (Terminal, Border beam) as not applicable
   to the web, with the reason. They are not components of this library and
   get no page. */
const notOnWeb = (e: Entry) => e.status === 'not-applicable';

/* Only a true compound sub-element shares its parent's page: something that
   cannot be rendered, or means nothing, outside that parent. */
export const FAMILIES: Record<string, { members: string[]; reason: string }> = families.families;
const memberOf = new Map(Object.entries(FAMILIES).flatMap(([parent, f]) => f.members.map((m) => [m, parent] as const)));

export interface Page extends Entry {
  category: string;
  categoryName: string;
  section: 'components' | 'blocks';
  members: Entry[];
}

const all = categories.flatMap((c) => c.components);
export const pages: Page[] = [];
for (const cat of categories) {
  for (const entry of cat.components) {
    if (notOnWeb(entry) || memberOf.has(entry.id)) continue;
    const members = (FAMILIES[entry.id]?.members ?? [])
      .map((id) => all.find((c) => c.id === id))
      .filter((m): m is Entry & { parity?: unknown } => !!m)
      .map(strip);
    pages.push({ ...strip(entry), category: cat.id, categoryName: cat.name, section: cat.id === 'blocks' ? 'blocks' : 'components', members });
  }
}
export const pageById = new Map(pages.map((p) => [p.id, p]));

/* Component categories in the order a reader reaches for them. Blocks are not
   here: they are their own section beside Components. */
const ORDER = ['layout', 'actions', 'inputs', 'navigation', 'data-display', 'feedback', 'overlays', 'typography', 'charts', 'media', 'commerce', 'screens', 'utility'];
const SHORT: Record<string, string> = {
  layout: 'Layout', actions: 'Actions', inputs: 'Inputs and forms', navigation: 'Navigation',
  'data-display': 'Data display', feedback: 'Feedback', overlays: 'Overlays', typography: 'Typography',
  charts: 'Charts', media: 'Media', commerce: 'Commerce', screens: 'Screens', utility: 'Utilities',
};
export const componentCategories = ORDER.map((id) => {
  const cat = categories.find((c) => c.id === id);
  if (!cat) throw new Error(`@prismata/core ${coreVersion} publishes no catalogue category "${id}"`);
  return { id, name: SHORT[id] ?? cat.name, description: cat.description, pages: pages.filter((p) => p.category === id) };
});
export const blocks = pages.filter((p) => p.section === 'blocks');
export const blockCategoryDescription = categories.find((c) => c.id === 'blocks')?.description ?? '';

export const counts = {
  components: pages.filter((p) => p.section === 'components').reduce((n, p) => n + 1 + p.members.length, 0),
  componentPages: pages.filter((p) => p.section === 'components').length,
  blocks: blocks.length,
  categories: componentCategories.length,
};

export const surfaces = (surfaceRecipes as unknown as { surfaces: { id: string; name: string; selector: string | null }[] }).surfaces
  .filter((s) => s.id !== 'none');

export const platformLibraries = (libraryRegistry as unknown as { libraries: { platform: string; framework: string; status: string }[] }).libraries;

/* The guides, all written. `holds` stays for a guide added later as planned. */
export const GUIDES: { id: string; label: string; built: boolean; holds: string[] }[] = [
  { id: 'motion', label: 'Motion', built: true, holds: [] },
  { id: 'theming', label: 'Theming and tokens', built: true, holds: ['PrismataProvider and its scope', 'The six palettes, light, dark and system', 'Token reference, generated from @prismata/core'] },
  { id: 'materials', label: 'Materials', built: true, holds: ['Plastic → Frost → Resin, and Haze, Stone, Mirage', 'Choosing a surface for a new component', 'Reduced transparency and forced colours'] },
  { id: 'accessibility', label: 'Accessibility', built: true, holds: ['Keyboard focus rings only, never on click', 'What React Aria provides, and what Prismata adds', 'Announcements: say only what a non-visual reader would miss'] },
  { id: 'forms', label: 'Forms', built: true, holds: ['Fields, labels and help text', 'Validation on the client and from the server', 'Submission states'] },
  { id: 'ssr', label: 'Server rendering', built: true, holds: ['SSRProvider and NoSsr', 'Streaming in the App Router', 'Stylesheet order'] },
];

/* ------------------------------------------------------------ client models
   Plain data, safe to hand to client components. */

export interface NavItem { label: string; to: string; planned?: boolean; keywords?: string[] }
export interface NavGroup { label: string; items: NavItem[]; collapsible?: boolean }
export type SectionId = 'start' | 'components' | 'blocks' | 'surfaces' | 'guides' | 'platforms';
export type NavModel = Partial<Record<SectionId, NavGroup[]>>;

const startNav: NavGroup[] = [
  { label: 'Get started', items: [
    { label: 'Installation', to: '/getting-started' },
    { label: 'Platforms', to: '/platforms' },
  ] },
  { label: 'Guides', items: GUIDES.map((g) => ({ label: g.label, to: `/guides/${g.id}`, planned: !g.built })) },
];

export const navModel: NavModel = {
  start: startNav,
  guides: startNav,
  components: [
    { label: 'Overview', items: [{ label: 'All components', to: '/components' }] },
    ...componentCategories.map((c) => ({
      label: c.name,
      collapsible: true,
      items: c.pages.map((p) => ({ label: p.name, to: `/components/${p.id}`, keywords: p.members.map((m) => m.name.toLowerCase()) })),
    })),
  ],
  blocks: [
    { label: 'Overview', items: [{ label: 'All blocks', to: '/blocks' }] },
    { label: 'Blocks', items: blocks.map((b) => ({ label: b.name, to: `/blocks/${b.id}` })) },
  ],
  surfaces: [
    { label: 'Overview', items: [{ label: 'All surfaces', to: '/surfaces' }, { label: 'Materials guide', to: '/guides/materials' }] },
    { label: 'Surfaces', items: surfaces.map((s) => ({ label: s.name, to: `/surfaces/${s.id}` })) },
  ],
};

export interface SearchEntry { id: string; label: string; section: string; to: string; description?: string }

/* Everything the search palette can reach. Family members are searchable by
   their own names and land on the parent's page. */
export function searchIndex(): SearchEntry[] {
  const out: SearchEntry[] = [];
  for (const p of pages) {
    out.push({ id: p.id, label: p.name, section: p.section === 'blocks' ? 'Blocks' : p.categoryName, to: `/${p.section}/${p.id}`, description: p.anatomy });
    for (const m of p.members) out.push({ id: m.id, label: m.name, section: p.categoryName, to: `/components/${p.id}`, description: `Documented on ${p.name}` });
  }
  for (const s of surfaces) out.push({ id: `surface-${s.id}`, label: s.name, section: 'Surfaces', to: `/surfaces/${s.id}`, ...(s.selector ? { description: s.selector } : {}) });
  for (const g of GUIDES) out.push({ id: `guide-${g.id}`, label: g.label, section: 'Guides', to: `/guides/${g.id}` });
  out.push({ id: 'install', label: 'Installation', section: 'Get started', to: '/getting-started' });
  out.push({ id: 'platforms', label: 'Platforms', section: 'Get started', to: '/platforms', description: platformLibraries.map((l) => l.framework).join(', ') });
  return out;
}

/* ------------------------------------------------------------ component pages
   Server-side helpers for the component templates. */

export const surfaceName = new Map(surfaces.map((s) => [s.id, s.name]));
export const componentPages = pages.filter((p) => p.section === 'components');
export const pageFor = (id: string): Page | undefined =>
  pageById.get(id) ?? pageById.get(memberOf.get(id) ?? '');

/* The export a catalogue name refers to, matched against what the library
   really exports (lib/exports.generated.json, from scripts/extract-props.ts).
   No match, no import line: a guessed name is worse than none. */
const norm = (s: string) => s.toLowerCase().replace(/colour/g, 'color').replace(/centre/g, 'center').replace(/[\s-]/g, '');
const exportByName = new Map((exportsList as string[]).map((e) => [norm(e), e]));
export const exportFor = (name: string): string | undefined => exportByName.get(norm(name));

export interface PropsMember { name: string; type: string; required: boolean; doc: string; default: string | null }
export interface PropsEntry { name: string; extends: string | null; file?: string; members?: PropsMember[] }
export const propsFor = (key: string): PropsEntry[] => (propsGenerated as unknown as Record<string, PropsEntry[]>)[key] ?? [];

/* Components and blocks made of a surface, members included. */
export const wornBy = (surfaceId: string) =>
  pages.filter((p) => p.surface.includes(surfaceId) || p.members.some((m) => m.surface.includes(surfaceId)));
