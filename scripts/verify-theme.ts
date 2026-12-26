/* Every custom property the library reads must resolve, in a browser, on every
 * element that reads it.
 *
 * `src/theme/published-properties.test.tsx` already mounts a provider and checks
 * that each `var(--pr-…)` in the stylesheets is one the provider writes. It
 * cannot catch three things:
 *
 *   1. The overlay container. React Aria portals a popover, a menu, a tooltip, a
 *      dialog, a drawer and the command palette to `document.body`, outside the
 *      scope element, so the provider stamps a second element for them. A
 *      property written to the scope and not to that container resolves to
 *      nothing on every overlay in the library while resolving correctly
 *      everywhere a unit test looks.
 *   2. A value that is present but not usable. jsdom records the property name;
 *      only a browser computes `blur(var(--pr-frost-blur))` and decides whether
 *      it is a filter or a syntax error.
 *   3. A stale bundle. A dev server serving an old copy of `@prismata/core`
 *      reports missing properties that are present in the source, which looks
 *      the same as a real defect unless the served page is checked.
 *
 * It asks in every palette, light and dark: a custom property can be written for
 * one mode alone.
 *
 *   node scripts/verify-theme.ts
 *   STORYBOOK_ORIGIN=http://127.0.0.1:6006 node scripts/verify-theme.ts
 */
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

const ORIGIN = process.env['STORYBOOK_ORIGIN'] ?? 'http://127.0.0.1:6006';

/* Properties a component sets on itself where it reads them, such as a grid's
   column count or a tree row's depth. Keep this in step with the same list in
   `published-properties.test.tsx`; a property in one list and not the other
   needs checking. */
const LOCAL = /^--pr-(angle|sweep|tour-cut|tour-hole|arc|arc-from|aspect|progress|fraction|strength|strength-colour|clamp-lines|fill-start|fill-size|cell-min|cell-span|cell-span-sm|cell-span-md|grid-columns|grid-gap|masonry-columns|masonry-columns-md|masonry-gap|recent-card|container-max|shell-sidebar|app-bar-size|app-bar-condensed|stack-gap|toolbar-gap|overflow-gap|text-size|text-leading|text-tracking|title-size|title-leading|title-tracking|watermark-image|watermark-opacity|watermark-size|scroll-fade-start|scroll-fade-end|tree-level|toc-level|media-aspect|media-fit|media-transport|keyboard-inset|gallery-count|gallery-thumb|lightbox-corner|player-bar|slider-track|picked|swatch|carousel-gap|carousel-padding|block-gap|block-padding)$/;

function stylesheetsUnder(directory: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) found.push(...stylesheetsUnder(path));
    else if (entry.name.endsWith('.scss')) found.push(path);
  }
  return found;
}

const read = new Set<string>();
for (const file of stylesheetsUnder(resolve(process.cwd(), 'src'))) {
  const source = readFileSync(file, 'utf8');
  for (const match of source.matchAll(/var\((--pr-[a-z0-9-]+)/g)) {
    if (match[1] && !LOCAL.test(match[1])) read.add(match[1]);
  }
}
const names = [...read].sort();

const failures: string[] = [];
const flat = createRequire(import.meta.url)('@prismata/core/flat') as { palettes: Record<string, unknown> };
const themes = Object.keys(flat.palettes).flatMap((palette) => ['light', 'dark'].map((mode) => [palette, mode] as const));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.setDefaultNavigationTimeout(90_000);
const computed: Record<string, Record<string, string>> = {};

for (const [palette, mode] of themes) {
  const where = `${palette} ${mode}`;
  /* A story with an overlay open, so both the scope and the portalled container
     exist at the same moment and can be asked the same question. */
  await page.goto(
    `${ORIGIN}/iframe.html?id=overlays-command-palette--palette&viewMode=story&globals=palette:${palette};mode:${mode}`,
    { waitUntil: 'networkidle' },
  );
  /* The palette asked for must be the one drawn, or sixteen passes prove one. */
  await page.waitForSelector(`#storybook-root [data-prismata-palette="${palette}"][data-prismata-mode="${mode}"]`, { state: 'attached', timeout: 45_000 }).catch(() => {});
  if (!await page.locator(`#storybook-root [data-prismata-palette="${palette}"][data-prismata-mode="${mode}"]`).count()) {
    failures.push(`${where}: the story did not take the palette and mode it was given`);
    continue;
  }
  /* The requirement is an overlay on screen, by whatever route, so the click is
   * conditional. This story must not carry a `play` function: one that opened the
   * palette on load would put the scrim under this click. `verify-stories` fails
   * any story that a measurement gate probes and that carries a play. */
  const dialog = page.locator('[role="dialog"]');
  if (await dialog.count() === 0) {
    await page.getByRole('button', { name: 'Open the palette' }).click();
  }
  await dialog.first().waitFor({ timeout: 45_000 });

  const result = await page.evaluate((wanted: string[]) => {
    const scope = document.querySelector<HTMLElement>('#storybook-root [data-prismata-scope]')!;
    const overlays = document.querySelector<HTMLElement>('[data-prismata-overlays]')!;
    const missing: { scope: string[]; overlays: string[] } = { scope: [], overlays: [] };
    if (!scope) return { error: 'no themed scope in the story' };
    if (!overlays) return { error: 'no overlay container, though an overlay is open' };

    const scopeStyle = getComputedStyle(scope);
    const overlayStyle = getComputedStyle(overlays);
    for (const name of wanted) {
      if (!scopeStyle.getPropertyValue(name).trim()) missing.scope.push(name);
      if (!overlayStyle.getPropertyValue(name).trim()) missing.overlays.push(name);
    }
    return { missing, counted: wanted.length };
  }, names);

  if ('error' in result) {
    failures.push(`${where}: ${result.error}`);
  } else {
    if (result.missing.scope.length) {
      failures.push(
        `${where}: ${result.missing.scope.length} propert(ies) the stylesheets read resolve to nothing on `
        + `the themed scope: ${result.missing.scope.join(', ')}`,
      );
    }
    if (result.missing.overlays.length) {
      failures.push(
        `${where}: ${result.missing.overlays.length} propert(ies) resolve to nothing on the overlay `
        + `container, so every portalled surface loses them: ${result.missing.overlays.join(', ')}`,
      );
    }
  }

  /* The materials, computed rather than declared. A `backdrop-filter` built from a
     property that does not resolve is a syntax error, and the surface renders as a
     flat translucent fill with no diffusion at all. Writing
     `-webkit-backdrop-filter` beside the standard property lets the minifier keep
     the wrong one, which only a computed value shows. */
  const materials = await page.evaluate(() => {
    const surface = document.querySelector<HTMLElement>('[role="dialog"]')!;
    const field = surface?.querySelector<HTMLElement>('[class*="field"]');
    /* The wash is the palette's sibling, not its parent (R-37). */
    const scrim = surface?.closest<HTMLElement>('[class*="scrim"]')?.querySelector<HTMLElement>(':scope > [data-pr-wash]');
    const filterOf = (el: Element | null | undefined, pseudo?: string): string => (el ? getComputedStyle(el, pseudo).backdropFilter : 'no element');
    return {
      /* The palette is a Resin frame (`.pr-dialog`, the filter on its ::before)
         holding a dipped Haze well, whose diffusion is a `filter` on its own ::before. */
      resin: filterOf(surface, '::before'),
      /* Core 4.0 paints an overlay on its ::before, the element itself carrying none. */
      overlay: filterOf(scrim, '::before'),
      haze: field ? getComputedStyle(field, '::before').filter : 'no element',
    };
  });

  for (const [material, value] of Object.entries(materials)) {
    const usable = value !== 'none' && value !== '' && !value.includes('var(');
    if (!usable) {
      failures.push(
        `${where}: ${material} computed to "${value}" — a filter built from a property that does not `
        + 'resolve is a syntax error, and the surface renders flat with no diffusion at all',
      );
    }
  }

  computed[where] = materials;
}

await browser.close();

console.log(JSON.stringify({
  suite: 'theme at runtime',
  propertiesRead: names.length,
  themes: themes.length,
  materials: computed['prism light'],
  failures,
}, null, 2));

if (failures.length) {
  console.error('\nThe theme a browser resolves is not the theme the stylesheets were written against.');
  console.error('If the source looks right, clear the dev server\'s cache before believing this:');
  console.error('  rm -rf node_modules/.cache/storybook node_modules/.vite');
  process.exit(1);
}
