/* Audit Prismata React against Prismata's catalogue: motion, materials and recipes.
 *
 * The re-evaluation of 29 September 2026 named three things nobody had measured
 * across all 284 components at once: which assigned motion no component plays,
 * which components paint a material by hand instead of wearing the surface the
 * catalogue gives them, and which recipes and presets no component uses at all.
 * This reports all three, per component, so the work can be planned and its
 * progress counted.
 *
 * It is a static reading of source, not a rendering. A finding here is a place
 * to look, and the per-surface appearance gate (`verify:materials`,
 * `verify:appearance`) decides whether the rendering is right. Each finding
 * says which kind it is.
 *
 *   node scripts/audit-recipes.ts                 summary to stdout
 *   node scripts/audit-recipes.ts --json out.json  full report as JSON
 *
 * It reads the catalogue from a sibling checkout of core (`../core`) when
 * there is one, because that is where an unreleased change to the catalogue
 * lives, and otherwise from the installed `@prismata/core`. Run the manifest
 * first (`pnpm run manifest`): what each component plays is read from it.
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { corePackage } from './core-checkout.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOCAL_CORE = corePackage({ root: ROOT });
const INSTALLED_CORE = join(ROOT, 'node_modules/@prismata/core');
const CORE = LOCAL_CORE && existsSync(join(LOCAL_CORE, 'tokens/catalogue')) ? LOCAL_CORE : INSTALLED_CORE;
console.error(`core: ${CORE} (${CORE === INSTALLED_CORE ? 'installed package' : 'local checkout'})`);

const manifestPath = join(ROOT, 'dist/component-manifest.json');
if (!existsSync(manifestPath)) {
  console.error('No dist/component-manifest.json. Run `pnpm run manifest` first.');
  process.exit(1);
}
interface ManifestComponent { id: string; name: string; category: string; status: string; recipes?: string[]; presets?: string[]; composedRecipes?: string[] }
interface CatalogueEntry { id: string; motion?: string[]; surface?: string[]; file: string }
interface Reason { reason: string; story?: string; trigger?: string; element?: string; note?: string; stories?: string[] }
interface Seen { how: string; story?: string; trigger?: string; element?: string; note?: string; stories?: string[] }
interface ComponentRecord {
  id: string; name: string; category: string; status: string;
  motion: { assigned: string[]; played: string[]; playedByChild: string[]; unplayed: string[] };
  surfaces: string[]; directory: string | null;
  classesWorn?: string[]; handWritten?: { backdropFilter: number; mixins: string[] };
  surfaceNotWorn?: string[]; surfaceReasons?: Record<string, Reason>;
}
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as { components: ManifestComponent[] };

const catalogue: Record<string, CatalogueEntry> = {};
const catalogueDir = join(CORE, 'tokens/catalogue');
if (existsSync(catalogueDir)) {
  for (const file of readdirSync(catalogueDir).filter((f) => f.endsWith('.json')).sort()) {
    for (const entry of JSON.parse(readFileSync(join(catalogueDir, file), 'utf8')).components) {
      catalogue[entry.id] = { ...entry, file };
    }
  }
} else {
  for (const category of JSON.parse(readFileSync(join(CORE, 'tokens/catalogue.json'), 'utf8')).categories) {
    for (const entry of category.components) catalogue[entry.id] = { ...entry, file: category.id };
  }
}
const recipes = (JSON.parse(readFileSync(join(CORE, 'tokens/motion-recipes.json'), 'utf8')) as { recipes: { id: string }[] }).recipes;
const surfaces = (JSON.parse(readFileSync(join(CORE, 'tokens/surfaces.json'), 'utf8')) as { surfaces: { id: string; class?: string; also?: string[] }[] }).surfaces;
const PRESETS = ['plastic', 'frost', 'resin', 'haze', 'stone', 'mirage', 'mirage-out', 'dismiss'];

/* Where the surfaces this reading cannot find are worn, measured in the built
   stories by `measure-surfaces.ts` (R-A2). Absent, every such surface is
   reported without a reason, as before. */
const measuredPath = join(ROOT, 'docs/proposals/2026-10-02-media-text-and-recipe-parity/surfaces-measured.json');
const measured = existsSync(measuredPath) ? JSON.parse(readFileSync(measuredPath, 'utf8')) as { measured: string; entries: Record<string, Record<string, Seen>> } : null;
/* The mixin of this library's that paints a surface's material by hand. A
   surface not seen in the stories, in a directory that includes its mixin, is
   painted rather than worn: R-A1's list. */
const MIXIN_FOR: Record<string, string> = { haze: 'haze-fill', frost: 'frost', resin: 'resin', stone: 'stone', plastic: 'plastic' };

/* The directory that exports a component, found the way the manifest finds it:
   a directory named after it with a barrel, or the neighbour whose barrel
   exports it (Radio lives in Checkbox's directory). */
const componentsDir = join(ROOT, 'src/components');
const directories = readdirSync(componentsDir)
  .map((entry) => join(componentsDir, entry))
  .filter((dir) => statSync(dir).isDirectory() && existsSync(join(dir, 'index.ts')));
const pascal = (id: string): string => id.split('-').map((part) => (part[0] ?? '').toUpperCase() + part.slice(1)).join('');
function directoryOf(id: string, name: string): string | null {
  const candidates = [pascal(id), name.replace(/[^A-Za-z0-9]/g, '')];
  for (const candidate of candidates) {
    const dir = join(componentsDir, candidate);
    if (existsSync(join(dir, 'index.ts'))) return dir;
  }
  for (const candidate of candidates) {
    const found = directories.find((dir) => new RegExp(`\\b${candidate}\\b`).test(readFileSync(join(dir, 'index.ts'), 'utf8')));
    if (found) return found;
  }
  return null;
}

const strip = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

/* What a surface's class is called in markup, so a component can be checked
   for wearing it. `button` and the native selectors are worn by the element. */
const WORN_BY_ELEMENT = new Set(['control', 'choice', 'native', 'none', 'plastic']);
const surfaceClasses: Record<string, string[]> = Object.fromEntries(surfaces.map((surface) => [
  surface.id,
  [surface.class, ...(surface.also ?? [])].filter((selector): selector is string => Boolean(selector?.startsWith('.')))
    .map((selector) => selector.slice(1).split(/[.:\s[]/)[0] ?? ''),
]));

/* The hand-written material a stylesheet paints: the mixins this library
   defines for each material, and raw `backdrop-filter` lines. */
/* `field.shell` is not here: it paints nothing. It makes a shell fill its row
   and sets the origin the field motion deforms around, layout the R-28 ruling
   carries into `.pr-field-shell` (16 November 2026). */
const MIXINS = /@include\s+(?:material\.)?(resin|frost|haze-fill|stone|plastic)\b/g;

const components: ComponentRecord[] = [];
for (const entry of manifest.components) {
  const spec: Partial<CatalogueEntry> = catalogue[entry.id] ?? {};
  const assigned = spec.motion ?? [];
  const own = new Set([...(entry.recipes ?? []), ...(entry.presets ?? [])]);
  const composed = new Set(entry.composedRecipes ?? []);
  const record: ComponentRecord = {
    id: entry.id, name: entry.name, category: entry.category, status: entry.status,
    surfaces: spec.surface ?? [], directory: null,
    motion: {
    assigned,
    played: assigned.filter((id) => own.has(id)),
    playedByChild: assigned.filter((id) => !own.has(id) && composed.has(id)),
    unplayed: assigned.filter((id) => !own.has(id) && !composed.has(id)),
    },
  };

  const dir = entry.status === 'implemented' ? directoryOf(entry.id, entry.name) : null;
  record.directory = dir ? dir.slice(ROOT.length + 1) : null;
  if (dir) {
    const files = readdirSync(dir);
    const scss = strip(files.filter((f) => f.endsWith('.scss')).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n'));
    const tsx = files.filter((f) => /\.tsx?$/.test(f) && !/\.(test|stories)\./.test(f))
      .map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
    const worn = new Set([...tsx.matchAll(/['"`\s](pr-[a-z-]+)['"`\s]/g)].map((m) => m[1] ?? ''));
    record.classesWorn = [...worn].sort();
    record.handWritten = {
      backdropFilter: (scss.match(/backdrop-filter\s*:(?!\s*none\b)/g) ?? []).length,
      mixins: [...scss.matchAll(MIXINS)].map((m) => m[1] ?? ''),
    };
    /* A surface counts as worn when its class is in the markup, or when the
       component composes a child that wears it (a hand-off this static reading
       cannot follow, so it is reported as "unverified" rather than as missing). */
    const notWorn = record.surfaces.filter((id) => !WORN_BY_ELEMENT.has(id)
      && !(surfaceClasses[id] ?? []).some((cls) => worn.has(cls)));
    record.surfaceNotWorn = notWorn;
    const handWritten = record.handWritten;
    if (measured && notWorn.length) {
      record.surfaceReasons = Object.fromEntries(notWorn.map((id): [string, Reason] => {
        const seen = measured.entries[entry.id]?.[id];
        if (seen?.how === 'child') return [id, { reason: 'worn by a child', story: seen.story, element: seen.element }];
        if (seen?.how === 'opened') return [id, { reason: 'worn once opened', story: seen.story, trigger: seen.trigger, element: seen.element }];
        if (seen?.how === 'optional') return [id, { reason: 'optional in the catalogue', note: seen.note }];
        const mixin = MIXIN_FOR[id];
        if (mixin && handWritten.mixins.includes(mixin)) {
          return [id, { reason: `painted by this library's ${MIXIN_FOR[id]} mixin, not worn (R-A1)` }];
        }
        return [id, { reason: seen ? `unresolved: ${seen.how === 'no-story' ? 'no story shows it' : 'not seen in its stories'}` : 'unmeasured', ...(seen?.stories?.length ? { stories: seen.stories } : {}) }];
      }));
    }
  }
  components.push(record);
}

const recipeUse = new Map<string, number>(recipes.map((recipe) => [recipe.id, 0]));
const presetUse = new Map<string, number>(PRESETS.map((preset) => [preset, 0]));
for (const entry of manifest.components) {
  for (const id of [...(entry.recipes ?? []), ...(entry.composedRecipes ?? [])]) if (recipeUse.has(id)) recipeUse.set(id, (recipeUse.get(id) ?? 0) + 1);
  for (const id of entry.presets ?? []) if (presetUse.has(id)) presetUse.set(id, (presetUse.get(id) ?? 0) + 1);
}

const implemented = components.filter((c) => c.status === 'implemented');
/* Several entries share a directory (Radio and RadioGroup live in Checkbox's),
   so material, which is read from a directory's stylesheets, is counted once per
   directory, by its first entry. */
const seenDirectories = new Set<string>();
const byDirectory = implemented.filter((c) => {
  if (!c.directory || seenDirectories.has(c.directory)) return false;
  seenDirectories.add(c.directory);
  return true;
});
const sum = (list: ComponentRecord[], pick: (c: ComponentRecord) => number): number => list.reduce((total, c) => total + pick(c), 0);
const summary = {
  core: CORE === LOCAL_CORE ? `local checkout (${CORE})` : 'installed @prismata/core',
  components: components.length,
  implemented: implemented.length,
  motion: {
    assigned: sum(components, (c) => c.motion.assigned.length),
    played: sum(components, (c) => c.motion.played.length),
    playedByChild: sum(components, (c) => c.motion.playedByChild.length),
    unplayed: sum(components, (c) => c.motion.unplayed.length),
    entriesWithUnplayed: components.filter((c) => c.motion.unplayed.length).length,
    recipesPlayedByNoComponent: [...recipeUse].filter(([, n]) => n === 0).map(([id]) => id),
    presetsPlayedByNoComponent: [...presetUse].filter(([, n]) => n === 0).map(([id]) => id),
  },
  materials: {
    directories: byDirectory.length,
    directoriesWithHandWrittenBackdropFilter: byDirectory.filter((c) => c.handWritten?.backdropFilter).length,
    backdropFilterLines: sum(byDirectory, (c) => c.handWritten?.backdropFilter ?? 0),
    directoriesUsingMaterialMixins: byDirectory.filter((c) => c.handWritten?.mixins.length).length,
    mixinUses: Object.fromEntries(Object.entries(byDirectory.flatMap((c) => c.handWritten?.mixins ?? [])
      .reduce<Record<string, number>>((acc, m) => ({ ...acc, [m]: (acc[m] ?? 0) + 1 }), {})).sort()),
    entriesWithASurfaceNotWornInMarkup: implemented.filter((c) => c.surfaceNotWorn?.length).length,
    ...(measured ? {
      surfacesNotWornInMarkup: Object.fromEntries(Object.entries(implemented.flatMap((c) => Object.values(c.surfaceReasons ?? {}))
        .map(({ reason }) => reason.replace(/^painted by .*/, 'painted by a mixin (R-A1)').replace(/^unresolved: .*/, 'unresolved'))
        .reduce<Record<string, number>>((acc, reason) => ({ ...acc, [reason]: (acc[reason] ?? 0) + 1 }), {})).sort()),
      surfacesMeasured: measured.measured,
    } : {}),
  },
};

const out = process.argv.indexOf('--json');
if (out !== -1) {
  writeFileSync(resolve(process.argv[out + 1] ?? 'audit.json'), JSON.stringify({
    generated: new Date().toISOString().slice(0, 10), summary, recipeUse: Object.fromEntries(recipeUse),
    presetUse: Object.fromEntries(presetUse), components,
  }, null, 2) + '\n');
}
console.log(JSON.stringify(summary, null, 2));
