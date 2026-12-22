/* Fail the build on a name the installed @prismata/core does not publish.
 *
 * Every fact the site states about Prismata is generated from the package, but a
 * page can still name a class in its markup (`pr-haze`, `pr-nav-item`) or a
 * surface by its id. Each must exist in the installed core, so a page written
 * against a vocabulary core has since changed fails here rather than rendering a
 * class that paints nothing (§3.10: parity is structural, not a review).
 *
 *   node scripts/check-names.ts
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const require = createRequire(import.meta.url);
const coreCss = readFileSync(require.resolve('@prismata/core/css'), 'utf8');
const vocabulary = (require('@prismata/core/surfaces') as { surfaces: { id: string }[] }).surfaces;
const catalogue = require('@prismata/core/catalogue') as { version: string; categories: { components: { id: string; surface?: string[] }[] }[] };

const published = new Set([...coreCss.matchAll(/\.(pr-[a-z0-9-]+)/g)].map((m) => m[1]));
const surfaceIds = new Set(vocabulary.map((s) => s.id));

const files = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? files(path) : /\.(tsx?|mdx)$/.test(name) ? [path] : [];
});

const failures = [];
for (const path of [...files(join(ROOT, 'app')), ...files(join(ROOT, 'lib'))]) {
  const code = readFileSync(path, 'utf8');
  for (const [, name] of code.matchAll(/["'`\s](pr-[a-z0-9-]+)(?=["'`\s.])/g)) {
    if (!published.has(name)) failures.push(`${relative(ROOT, path)}: class "${name}" is not in @prismata/core's stylesheet`);
  }
  for (const [, id] of code.matchAll(/\b(?:surface|madeOf)\(\s*'([a-z-]+)'\s*\)/g)) {
    if (id && !surfaceIds.has(id)) failures.push(`${relative(ROOT, path)}: surface "${id}" is not in @prismata/core's vocabulary`);
  }
}
for (const category of catalogue.categories) for (const entry of category.components) {
  for (const id of entry.surface ?? []) if (!surfaceIds.has(id)) failures.push(`catalogue ${entry.id}: surface "${id}" is not in the vocabulary`);
}
/* A family groups a sub-element onto its parent's page (lib/families.json).
   Both have to be entries the catalogue publishes, or the page and its search
   entries point at nothing. */
const entryIds = new Set(catalogue.categories.flatMap((c) => c.components.map((e) => e.id)));
const { families } = JSON.parse(readFileSync(join(ROOT, 'lib/families.json'), 'utf8')) as { families: Record<string, { members: string[] }> };
for (const [parent, family] of Object.entries(families)) {
  for (const id of [parent, ...family.members]) {
    if (!entryIds.has(id)) failures.push(`lib/families.json: "${id}" is not in the catalogue`);
  }
}

console.log(JSON.stringify({ suite: 'names the installed core publishes', core: catalogue.version, classes: published.size, surfaces: surfaceIds.size, failures }, null, 2));
if (failures.length) process.exit(1);
