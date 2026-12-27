/* Writes the navigation and the search index as data the client imports:
 *
 *   lib/nav.generated.json     every section's side navigation
 *   lib/search.generated.json  what the search palette can reach
 *
 * Both are the same on every page. As modules the bundler emits each once, and
 * the browser caches it; as layout props they were written into every exported
 * page. lib/site.ts has already dropped the catalogue's internal fields.
 *
 *   node scripts/site-index.ts */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentPages, navModel, searchIndex } from '../lib/site.ts';

const LIB = join(dirname(fileURLToPath(import.meta.url)), '../lib');

/* A page's first sentence, read from its source: the pages are TSX, which Node
   does not run. One that cannot be read fails the build, or search would go
   back to describing materials with nobody noticing. */
const leads = new Map(componentPages.map((p) => {
  const source = readFileSync(join(LIB, `../app/_docs/pages/${p.id}.tsx`), 'utf8');
  const lead = /^ {2}lead: (['"`])(.*?)(?<!\\)\1,$/m.exec(source)?.[2];
  if (!lead) throw new Error(`app/_docs/pages/${p.id}.tsx has no lead that search can read`);
  return [p.id, lead.replace(/\\(.)/g, '$1')] as const;
}));
const search = searchIndex(leads);
writeFileSync(join(LIB, 'nav.generated.json'), JSON.stringify(navModel) + '\n');
writeFileSync(join(LIB, 'search.generated.json'), JSON.stringify(search) + '\n');
console.log(`Navigation for ${Object.keys(navModel).length} sections, ${search.length} search entries`);
