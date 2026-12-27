/* Generate Prismata React's token surfaces from Prismata's generated export.
 *
 * CONTRACT §1: "A hard-coded #7338EF, 40px or 1.95px anywhere in a library is a
 * defect, because it is a value that can no longer be changed centrally." This
 * script is the only place a Prismata value may enter the library, so a
 * hand-written _tokens.scss is a defect. Both outputs are gitignored for the
 * same reason: a committed generated file invites hand edits.
 *
 * The source is the resolved flat export, not the raw DTCG tree. The same
 * section says so: "Generated exports for TypeScript, Swift and Kotlin are
 * emitted from it into core/exports/. A library imports those". Reading the
 * tree would mean a second implementation of alias resolution, which is the
 * divergence §1 warns about.
 *
 * Palette colours are absent. Palette and mode are runtime choices: their
 * values arrive as custom properties from Prismata's theme stylesheet, and the
 * provider switches between them. What is generated here is everything that
 * does not vary that way.
 *
 * Two outputs, because SCSS and TypeScript need different things:
 *
 *   src/styles/_tokens.scss       compile-time values: arithmetic, media
 *                                 queries, and anything that cannot be a custom
 *                                 property, such as a blur radius inside a
 *                                 `filter` shorthand.
 *   src/theme/tokens.generated.ts a typed object, so reading the theme gives
 *                                 completion and a compile error rather than an
 *                                 undefined at runtime.
 *
 *   node scripts/build-tokens.ts
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { corePackage } from './core-checkout.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');

/* Resolved at run time, so a moved checkout fails here rather than falling back
   to stale values. */
const LOCAL = corePackage({ root: ROOT });
const CANDIDATES = [
  resolve(ROOT, 'node_modules/@prismata/core/exports/prismata-tokens.ts'),
  ...(LOCAL ? [join(LOCAL, 'exports/prismata-tokens.ts')] : []),
];
const SOURCE = CANDIDATES.find((path) => {
  try { readFileSync(path); return true; } catch { return false; }
});
if (!SOURCE) {
  console.error('Cannot find the generated prismata-tokens export. Looked in:\n  ' + CANDIDATES.join('\n  '));
  console.error('\nPrismata React consumes the design system; it does not carry its own copy of these values.');
  process.exit(1);
}
console.error(`core: ${SOURCE === CANDIDATES[0] ? `${resolve(ROOT, 'node_modules/@prismata/core')} (installed package)` : `${LOCAL} (local checkout)`}`);

const body = readFileSync(SOURCE, 'utf8');
const open = body.indexOf('{');
const close = body.lastIndexOf('}');
if (open === -1 || close === -1) {
  console.error(`${SOURCE} is not the expected generated shape.`);
  process.exit(1);
}
/* Generated, so the shape is stable; a trailing comma is the one thing JSON
   will not accept from it. */
const literal = body.slice(open, close + 1).replace(/,(\s*[}\]])/g, '$1');

let tokenMap;
try {
  tokenMap = JSON.parse(literal);
} catch (error) {
  console.error(`Could not parse ${SOURCE}: ${(error as Error).message}`);
  process.exit(1);
}

/* An unresolved alias that reaches a stylesheet is a broken value, so it stops
   the build rather than being written out. */
for (const [name, value] of Object.entries(tokenMap)) {
  if (typeof value === 'string' && /^\{.+\}$/.test(value)) {
    console.error(`Unresolved alias ${value} at "${name}".`);
    console.error('The upstream export is stale — run tools/build-tokens.cjs in the design system.');
    process.exit(1);
  }
}

const kebab = (name: string): string => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/\./g, '-').toLowerCase();
/* Quote everything that is not provably safe bare. The danger status symbol is
   a bare `!`, which SCSS reads as the start of `!important` and refuses, so
   `$pr-feedback-light-danger-symbol: !;` must be quoted. Status symbols, font
   stacks and easing curves are all strings; only numbers, numbers with a unit,
   and hex colours are values SCSS should read literally. */
const SAFE_BARE = /^(-?\d*\.?\d+[a-z%]*|#[0-9a-fA-F]{3,8})$/;
const scssValue = (value: unknown): string => {
  if (typeof value === 'number') return String(value);
  const text = String(value);
  return SAFE_BARE.test(text) ? text : JSON.stringify(text);
};

const entries = Object.entries(tokenMap).filter(([, value]) => value === null || typeof value !== 'object');

const model = createRequire(import.meta.url);

/* The field rim and the beside floor at compact density. A long pin input takes both at
   comfortable density too, once its row stops fitting (the model's `pin-box` exception, core 5.12.0), and a
   stylesheet can only read those of the density in force. */
const { floors } = model('@prismata/core/flat') as { floors: { fieldRim?: { compact?: number }; compact?: { beside?: number; window?: number }; comfortable?: { window?: number } } };
if (floors.fieldRim?.compact === undefined || floors.compact?.beside === undefined) throw new Error('Core gives no compact field rim or beside floor, which PinInput reads.');

/* How near the window's edge a floating part may come (S-14, core 5.14.0). A stylesheet reads
   `--pr-floor-window`; React Aria places a menu or a tooltip by arithmetic and needs the number. */
const windowFloors = { comfortable: floors.comfortable?.window, compact: floors.compact?.window };
if (windowFloors.comfortable === undefined || windowFloors.compact === undefined) throw new Error('Core gives no window floor (S-14), which every floating part reads (core 5.14.0).');

const scss = [
  "// Generated from Prismata's design tokens. Do not edit, and do not commit.",
  `// Source: ${SOURCE}`,
  '//',
  '// These are the compile-time values. Everything that varies with palette,',
  '// mode or density is a custom property instead and is not listed here.',
  '',
  ...entries.map(([name, value]) => `$pr-${kebab(name)}: ${scssValue(value)};`),
  `$pr-field-rim-compact: ${floors.fieldRim.compact}px;`,
  `$pr-floor-beside-compact: ${floors.compact.beside}px;`,
  '',
].join('\n');

/* How long a confirmation that leaves by itself stays, once its opening recipe has settled
   (CONTRACT §12, `hold`). It is in the component model and not among the flat tokens, and
   the model is far too large to import for one number. */
const holds: Record<string, Record<string, number>> = {};
for (const category of ['actions', 'typography']) {
  const { components } = model(`@prismata/core/components/${category}.json`) as { components: { id: string; grows?: { state: string; hold?: number }[] }[] };
  for (const one of components) for (const growth of one.grows ?? []) if (growth.hold !== undefined) (holds[one.id] ??= {})[growth.state] = growth.hold;
}
for (const state of ['copied', 'error']) {
  if (holds['copy-button']?.[state] === undefined) throw new Error(`The component model gives the copy button's \`${state}\` growth no \`hold\`, which CopyButton reads (core 5.14.0).`);
}

/* How far an input is followed before the change it drives is complete (CONTRACT §16,
   `follows`): the app bar's 16 points of scroll. */
const follows: Record<string, number> = {};
{
  const { components } = model('@prismata/core/components/layout.json') as { components: { id: string; follows?: { distance: number } }[] };
  for (const one of components) if (one.follows) follows[one.id] = one.follows.distance;
}
if (follows['app-bar'] === undefined) throw new Error("The component model gives the app bar no `follows`, which AppBar reads (core 5.11.0).");

const ts = [
  "/* Generated from Prismata's design tokens. Do not edit, and do not commit. */",
  '',
  'export const prismataTokens = {',
  ...entries.map(([name, value]) => `  ${JSON.stringify(name)}: ${JSON.stringify(value)},`),
  '} as const;',
  '',
  'export type PrismataTokenName = keyof typeof prismataTokens;',
  '',
  '/** Milliseconds a confirmation stays after its opening recipe settles, by component and state. */',
  `export const prismataHolds = ${JSON.stringify(holds)} as const;`,
  '',
  "/** The least a floating part keeps from the window's edge, by density (S-14). */",
  `export const prismataWindowFloor = ${JSON.stringify(windowFloors)} as const;`,
  '',
  '/** Points of input a component follows from one state to the next. */',
  `export const prismataFollows = ${JSON.stringify(follows)} as const;`,
  '',
].join('\n');

mkdirSync(resolve(ROOT, 'src/styles'), { recursive: true });
mkdirSync(resolve(ROOT, 'src/theme'), { recursive: true });
writeFileSync(resolve(ROOT, 'src/styles/_tokens.scss'), scss);
writeFileSync(resolve(ROOT, 'src/theme/tokens.generated.ts'), ts);

/* Compile what was just written. A token file that does not parse fails here,
   with the offending line, rather than inside the first component that imports
   it. */
const sass = await import('sass');
try {
  sass.compileString(scss, { syntax: 'scss' });
} catch (error) {
  console.error('The generated _tokens.scss does not compile:\n' + (error as Error).message);
  process.exit(1);
}

console.log(`${entries.length} tokens -> src/styles/_tokens.scss and src/theme/tokens.generated.ts (compiles)`);
