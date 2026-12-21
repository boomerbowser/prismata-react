// @ts-nocheck Strict types pending: see docs/2026-12-21-react-4-plan.md, "Scripts in TypeScript".
/* Fail when the exported site carries the catalogue's parity data.
 *
 * The catalogue's `parity` field records which other libraries a component
 * corresponds to. It is an internal measure and must never reach a page, the
 * browser bundle or a public file (Meridian, 26 November 2026). lib/site.ts
 * drops it before anything is handed to a client component; this checks the
 * result rather than trusting that.
 *
 *   node scripts/check-parity.ts   (after `next build`, which writes out/)
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../out');
/* The keys the catalogue's parity records use, as they would appear in
   serialised data. */
const PATTERN = /["']?(parity|equivalentTo)["']?\s*:|\b(mantine|mui|antd|primereact|chakra):/i;

const files = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? files(path) : /\.(html|js|json|txt)$/.test(name) ? [path] : [];
});

const failures = [];
for (const path of files(OUT)) {
  const text = readFileSync(path, 'utf8');
  const m = PATTERN.exec(text);
  if (m) failures.push(`${relative(OUT, path)}: "${text.slice(Math.max(0, m.index - 30), m.index + 40)}"`);
}
console.log(JSON.stringify({ suite: 'no parity data in the exported site', files: files(OUT).length, failures }, null, 2));
if (failures.length) process.exit(1);
