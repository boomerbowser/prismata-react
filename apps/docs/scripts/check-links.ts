// @ts-nocheck Strict types pending: see docs/2026-12-21-react-4-plan.md, "Scripts in TypeScript".
/* Fail the build on an internal link to a page or file the export does not
 * contain. A component page that links a block under /components/, or a demo
 * that points at a route that does not exist, is caught here rather than by a
 * reader.
 *
 *   node scripts/check-links.ts   (after next build) */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../out');
/* The Image page's fallback demo points at a picture that does not exist, on purpose. */
const INTENDED = new Set(['/demo/missing.jpg']);

const html = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? html(p) : n.endsWith('.html') ? [p] : [];
});
const failures = new Map();
for (const file of html(OUT)) {
  for (const [, href] of readFileSync(file, 'utf8').matchAll(/href="(\/[^"#?]*)/g)) {
    if (href.startsWith('/_next') || INTENDED.has(href)) continue;
    const target = join(OUT, href);
    if (existsSync(target) || existsSync(join(target, 'index.html'))) continue;
    failures.set(href, file.slice(OUT.length));
  }
}
if (failures.size) {
  for (const [href, from] of failures) console.error(`${from}: links to ${href}, which the export does not contain`);
  process.exit(1);
}
console.log('internal links: all resolve');
