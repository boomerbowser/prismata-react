/* Writes the navigation and the search index as data the client imports:
 *
 *   lib/nav.generated.json     every section's side navigation
 *   lib/search.generated.json  what the search palette can reach
 *
 * Both are the same on every page. As modules the bundler emits each once, and
 * the browser caches it; as layout props they were written into every exported
 * page. lib/site.ts has already dropped the catalogue's internal fields.
 *
 *   node scripts/site-index.ts   (after extract-props.ts, whose output site.ts reads) */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { navModel, searchIndex } from '../lib/site.ts';

const LIB = join(dirname(fileURLToPath(import.meta.url)), '../lib');
const search = searchIndex();
writeFileSync(join(LIB, 'nav.generated.json'), JSON.stringify(navModel) + '\n');
writeFileSync(join(LIB, 'search.generated.json'), JSON.stringify(search) + '\n');
console.log(`Navigation for ${Object.keys(navModel).length} sections, ${search.length} search entries`);
