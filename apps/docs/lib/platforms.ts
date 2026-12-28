/* Prismata's component libraries, read from core's registry, so a library added
 * there appears here with no further step.
 *
 * Where each one runs is core's too, from the design Meridian ruled for it (28 December
 * 2026). A system that comes in a later release isn't said here. */
import registry from '@prismata/core/libraries' with { type: 'json' };

interface Library { key: string; name: string; systems: string[]; status: string; stage?: string | null; package?: string | null }

const STATUS: Record<string, string> = { 'in-development': 'In development', planned: 'Planned' };
/* The board's order. One it doesn't know goes last. */
const ORDER = ['react', 'vue', 'svelte', 'angular', 'web-components', 'rust', 'swiftui', 'compose', 'react-native'];
const place = (key: string) => (ORDER.includes(key) ? ORDER.indexOf(key) : ORDER.length);

const list = new Intl.ListFormat('en', { type: 'conjunction' });
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const platforms = (registry as unknown as { libraries: Library[] }).libraries
  .map((l) => ({
    id: l.key,
    name: l.name,
    runsOn: list.format(l.systems),
    built: l.status === 'built',
    status: l.status === 'built' ? [l.stage ? capital(l.stage) : 'Released', l.package ? 'on npm' : ''].filter(Boolean).join(', ') : STATUS[l.status] ?? capital(l.status),
  }))
  .sort((a, b) => place(a.id) - place(b.id));
