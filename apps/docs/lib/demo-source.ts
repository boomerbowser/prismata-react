/* A demo's source, read from app/_demos/ at build time, so the code beside a
 * demo is the file that renders it. Server only. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DEMOS = join(process.cwd(), 'app/_demos');

/* Demo files carry a header comment for maintainers; readers get the code. */
export const forReader = (src: string) => src.replace(/^'use client';\s*/, '').replace(/^\/\*[\s\S]*?\*\/\s*/, '').trimEnd();

export function demoSource(file: string): string {
  if (!/^[\w-]+\/\w+\.tsx$/.test(file)) throw new Error(`Not a demo file: ${file}`);
  return forReader(readFileSync(join(DEMOS, file), 'utf8'));
}

/* A file from this repository's own library source, for a block's "Fork the
   source" tab: the complete component, as the package builds it. */
const LIBRARY = join(process.cwd(), '../../src');
export function librarySource(file: string): string {
  if (!/^components\/\w+\/\w+\.tsx$/.test(file)) throw new Error(`Not a library component file: ${file}`);
  return readFileSync(join(LIBRARY, file), 'utf8').trimEnd();
}
