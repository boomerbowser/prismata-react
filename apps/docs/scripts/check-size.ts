/* Fail when the exported site grows past its budget.
 *
 * Every deployment keeps its own copy of the export, so its size is multiplied
 * by every push. In December 2026 it was 233 MB, because the navigation and the
 * search index were props of the layout and Next wrote them into each page. The
 * budget is per page, so adding pages is fine and repeating shared data is not.
 *
 *   node scripts/check-size.ts   (after next build) */
import { readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../out');
const PER_PAGE_KB = 275;

const files = readdirSync(OUT, { recursive: true, encoding: 'utf8' }).map((f) => join(OUT, f)).filter((f) => statSync(f).isFile());
const total = files.reduce((n, f) => n + statSync(f).size, 0);
const pages = files.filter((f) => f.endsWith('.html')).length;
if (!pages) { console.error('out/ holds no pages: run next build first'); process.exit(1); }
const perPage = total / 1000 / pages;
console.log(`export: ${(total / 1e6).toFixed(1)} MB over ${pages} pages, ${perPage.toFixed(0)} KB each (budget ${PER_PAGE_KB})`);
if (perPage > PER_PAGE_KB) {
  console.error('Over budget. Look for data every page repeats: props passed from app/layout.tsx to a client component are written into each page.');
  process.exit(1);
}
