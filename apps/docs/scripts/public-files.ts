// @ts-nocheck Strict types pending: see docs/2026-12-21-react-4-plan.md, "Scripts in TypeScript".
/* Publish the library's machine-readable files from the site, without the
 * catalogue's parity data.
 *
 * The library's build writes dist/component-manifest.json and dist/llms.txt
 * for assistants and tools. The site serves both at its root. The manifest's
 * `parity` and `equivalentTo` fields record which other libraries a component
 * corresponds to: an internal measure that must not be published (Meridian,
 * 26 November 2026), so they are dropped here, wherever they occur. The copies
 * in public/ are gitignored and rebuilt by `dev` and `build`;
 * scripts/check-parity.ts then checks the exported site.
 *
 *   node scripts/public-files.ts   (after the library's `pnpm build`)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const DIST = join(HERE, '../../../dist');
const PUBLIC = join(HERE, '../public');
const INTERNAL = new Set(['parity', 'equivalentTo']);

for (const f of ['component-manifest.json', 'llms.txt']) {
  if (!existsSync(join(DIST, f))) {
    console.error(`dist/${f} is missing: build the library first (pnpm build at the repository root).`);
    process.exit(1);
  }
}

const strip = (v) => {
  if (Array.isArray(v)) return v.map(strip);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => !INTERNAL.has(k)).map(([k, x]) => [k, strip(x)]));
  return v;
};

mkdirSync(PUBLIC, { recursive: true });
const manifest = strip(JSON.parse(readFileSync(join(DIST, 'component-manifest.json'), 'utf8')));
writeFileSync(join(PUBLIC, 'component-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
const llms = readFileSync(join(DIST, 'llms.txt'), 'utf8').split('\n').filter((l) => !/\b(parity|equivalent to)\b/i.test(l)).join('\n');
writeFileSync(join(PUBLIC, 'llms.txt'), llms);
console.log('Published component-manifest.json and llms.txt without parity data.');

/* The demos' photographs and media: the library's Storybook fixtures, copied
   rather than duplicated in the repository (credits are in
   .storybook/fixtures/README.md and on each page that shows one). */
import { copyFileSync, readdirSync } from 'node:fs';
const FIXTURES = join(HERE, '../../../.storybook/fixtures');
const DEMO = join(PUBLIC, 'demo');
mkdirSync(DEMO, { recursive: true });
for (const f of readdirSync(join(FIXTURES, 'photos'))) if (f.endsWith('.jpg')) copyFileSync(join(FIXTURES, 'photos', f), join(DEMO, f));
for (const f of ['harbour.mp4', 'harbour.en.vtt', 'harbour.fr.vtt', 'episode.m4a']) copyFileSync(join(FIXTURES, f), join(DEMO, f));
