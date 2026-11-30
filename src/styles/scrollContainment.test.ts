/* A scroller in the page's flow never stops the page from scrolling.
 *
 * `overscroll-behavior: contain` holds a scroll inside the element it is set
 * on, and a browser honours it on an axis that element has nothing to scroll
 * in. A code block or a carousel that only scrolls sideways then swallowed
 * every vertical swipe and wheel turn that began over it. On a phone, where
 * such a block fills the screen, the page was stuck (found on the
 * documentation site, 29 November 2026).
 *
 * So both axes are contained only by a surface that floats over the page,
 * where the page behind it must not move. Everything else contains the inline
 * axis at most. A new overlay is added to the list below on purpose.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(__dirname, '..');

/** Surfaces over the page. Each contains both axes by design. */
const OVERLAYS = new Set([
  'components/Lightbox/Lightbox.module.scss',
  'components/FloatingWindow/FloatingWindow.module.scss',
]);

function scss(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return scss(path);
    return name.endsWith('.scss') ? [path] : [];
  });
}

describe('scroll containment', () => {
  it('contains both axes only on a surface over the page', () => {
    const offenders = scss(SRC)
      .map((path) => ({ file: relative(SRC, path), code: readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '') }))
      .filter(({ file, code }) => !OVERLAYS.has(file) && /overscroll-behavior(-y|-block)?\s*:\s*contain/.test(code))
      .map(({ file }) => file);
    expect(offenders).toEqual([]);
  });
});
