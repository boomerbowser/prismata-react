/* Prismata's component libraries, read from core's registry, so a library added
 * there appears here with no further step.
 *
 * Core gives two of them no name yet, and says for none where it runs. Those
 * words are the approved Platforms board's. */
import registry from '@prismata/core/libraries' with { type: 'json' };

interface Library { key: string; platform: string; name: string | null; framework: string; status: string; stage?: string | null; package?: string | null }

const NAMES: Record<string, string> = { swiftui: 'Prismata SwiftUI', compose: 'Prismata Compose' };
const RUNS_ON: Record<string, string> = {
  web: 'Web', rust: 'Windows and Linux', swiftui: 'iPhone, iPad, Mac', compose: 'Android', 'react-native': 'iOS and Android',
};
const STATUS: Record<string, string> = { 'in-development': 'In development', planned: 'Planned' };
/* The board's order. One it doesn't know goes last. */
const ORDER = ['react', 'vue', 'svelte', 'angular', 'web-components', 'rust', 'swiftui', 'compose', 'react-native'];
const place = (key: string) => (ORDER.includes(key) ? ORDER.indexOf(key) : ORDER.length);

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const platforms = (registry as unknown as { libraries: Library[] }).libraries
  .map((l) => ({
    id: l.key,
    name: l.name ?? NAMES[l.key] ?? `Prismata ${l.framework}`,
    runsOn: RUNS_ON[l.platform] ?? l.framework,
    built: l.status === 'built',
    status: l.status === 'built' ? [l.stage ? capital(l.stage) : 'Released', l.package ? 'on npm' : ''].filter(Boolean).join(', ') : STATUS[l.status] ?? capital(l.status),
  }))
  .sort((a, b) => place(a.id) - place(b.id));
