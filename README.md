# Prismata React

React components for the [Prismata](https://github.com/boomerbowser/prismata) design
system. The package name is `@prismata/react`.

Prismata React implements Prismata for React. It takes every token, material and
motion recipe from `@prismata/core` and defines none of its own. The
requirements it is held to are in `libraries/CONTRACT.md` in the design system
repository.

## Status

Version `1.0.0-alpha.1` in this branch, not yet published; npm's `alpha` tag is
still `0.2.0-alpha.1`. Licensed under MIT (see `LICENSE`):

```bash
npm install @prismata/react@alpha @prismata/core
```

**It is an alpha, published as it stands.** Its API can change between alphas
without notice. It depends on `@prismata/core` 5.19.0. New core releases are taken up by hand, in a pull request.

Prismata was called Crystal until core 3.0.0, and this library was published as
`@crystal-ui/react` until 0.2.0-alpha.1. Both old packages are deprecated. Records
dated before the rename, such as `docs/closed-issues.md` and `docs/proposals/`,
keep the old names.

It is published for a bundler. Next.js, Vite and Remix bring their own. Where
nothing provides one (a Node server that renders without bundling, a script, a
test runner that loads packages natively), bundle with webpack or esbuild:
plain Node ESM refuses the package, because it imports Prismata's JSON without
an import attribute, and any bundler inlines it. For a server entry:

```bash
esbuild server.jsx --bundle --platform=node --format=esm --jsx=automatic \
  --loader:.css=empty --outfile=server.mjs
```

The stylesheets are the page's, so a server bundle leaves them out;
`pnpm run verify:bundled` checks this path on every change.

282 of the 284 components in Prismata's catalogue are implemented. The other two,
`terminal` and `border-beam`, are recorded as not applicable, with the reasons in
the catalogue. Per-component status is in the generated
`component-manifest.json`, and the design system records it in
`libraries/status/web.json`.

The documentation website, slice Q of the plan, is begun in `apps/docs`: a
Next.js site with one page per Prismata surface and the list of Prismata's
component libraries with the version each has published, generated from the
installed core (`pnpm --filter @prismata/docs dev`). It is not
deployed yet. Storybook is the review surface for components until their pages
exist.

The plan is [`docs/implementation-plan.md`](docs/implementation-plan.md). Open
issues are in [`docs/open-issues.md`](docs/open-issues.md).

## Using it

Import Prismata's stylesheets once, before this library's, and wrap the
application or any subtree in `PrismataProvider`.

```tsx
import '@prismata/core/theme';
import '@prismata/core/css';
import '@prismata/react/styles.css';
import { PrismataProvider, Button } from '@prismata/react';

<PrismataProvider palette="prism" mode="light">
  <Button variant="primary">Save</Button>
</PrismataProvider>
```

The provider scopes the theme to its own element, so a dark region inside a light
page needs no second root. `usePrismataTheme` throws outside a provider.

Prismata paints every `<button>` by element, so the core stylesheets are required.
Without them a button renders with the browser's default appearance.

Three entry points: `@prismata/react` (every component), `@prismata/react/blocks`
(the blocks, which products are expected to fork) and `@prismata/react/editor`
(`RichTextEditor`, Prismata's rich text surface with TipTap bound to it). The editor's
TipTap packages are optional peer dependencies, installed only if you import it; the
engine-agnostic `RichTextSurface` and the format vocabulary stay in the main entry.
See `docs/proposals/2026-10-02-media-text-and-recipe-parity.md`.

## Making it your own

Prismata is one design system, not one look. Everything below needs
`@prismata/core` 3.1 and keeps every contrast floor and accessibility route.

```tsx
import '@prismata/core/fidelity'; // beside '@prismata/core/css'
import { PrismataProvider, generatePalette } from '@prismata/react';

const brand = generatePalette({ seed: '#00C2A8', companion: '#3D45E5', tint: 0.4, name: 'Lagoon' });

<PrismataProvider
  palette={brand}                 // or 'prism', 'cobalt', …
  atmosphereStyle="horizon"       // aurora (default), horizon, spotlight, mesh, still
  fidelity="auto"                 // baseline (default), full, lite, auto
  fidelityRules={[{ when: { platform: 'Android', model: '/^Pixel 6/' }, tier: 'lite' }]}
>
```

- **`generatePalette`** builds both modes from any brand colour, with a tested
  secondary pair (`--pr-secondary`, `--pr-on-secondary` and the soft forms). It
  throws rather than return a palette that fails a contrast floor. The six
  authored palettes carry the same tested pair from Prismata 3.1.
- **`<Button variant="secondary">`** and **`<ThemeIcon variant="secondary">`**
  use that pair, for an action of lower rank beside the one primary.
- **`atmosphereStyle`** chooses where Plastic's light falls.
- **`fidelity`** spends a desktop GPU on rim lensing and a pointer
  highlight (`full`), or removes live blur for weak devices (`lite`). Read the
  result with `usePrismataFidelity()`.

The specification is `@prismata/core/docs/colors.md` ("Generated palettes") and
`materials.md` ("Atmosphere styles", "Fidelity tiers").

## How it consumes Prismata

`@prismata/core` is a dependency, installed from npm at `^3.2.2`.

Design values enter the library in one place. `scripts/build-tokens.ts` reads
Prismata's generated export and writes `src/styles/_tokens.scss` and
`src/theme/tokens.generated.ts`. Both files are gitignored. `pnpm lint:tokens`
fails on a hard-coded colour or length anywhere else in the source.

## Changing how something looks or moves

A change starts in Prismata's baseline, then goes into `@prismata/core` if core needs it, and comes here last. This library draws what core publishes. If the baseline hasn't drawn a state or a movement yet, ask for it there and leave it out here until it exists.

## Decisions

**React Aria Components.** Radix ships no date picker, calendar, combobox, table,
tree, colour picker, number field, tag group or drag and drop, and the contract
says to wrap a maintained primitive instead of building one. React Aria also
exposes state as `data-*` attributes, which lets the styling be plain SCSS.

**SCSS.** Runtime theming uses custom properties and compile-time values are SCSS
variables, so the library needs no style runtime.

**Motion.** The engines, springs, recipes and state derivation come from
`@prismata/core`. This library implements the React lifecycle around them:
refs, effects and cleanup.

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm tokens` | Regenerates the token files from Prismata. |
| `pnpm build` | Builds the package, the type declarations and the component manifest. |
| `pnpm typecheck` | Runs TypeScript in strict mode. |
| `pnpm test` | Runs the unit tests with Vitest. |
| `pnpm test:jest` | Runs the Jest compatibility suite. |
| `pnpm lint:tokens` | Fails on a hard-coded design value. |
| `pnpm storybook` | Starts Storybook on port 6006. |
| `pnpm verify` | Runs the token lint, the type check, the story checks, both test suites and the build. |
| `pnpm verify:targets` | Measures target sizes in a browser. |
| `pnpm verify:behaviour` | Checks keyboard and motion behaviour in a browser. |
| `pnpm verify:theme` | Checks the theme as rendered. |
| `pnpm verify:materials` | Compares the rendered materials with Prismata's. |
| `pnpm verify:conformance` | Measures the rendered button, loading motion and overlays against the Sketch baseline's own numbers. |
| `pnpm verify:overrides` | Finds styles here that replace a value Prismata draws. |
| `pnpm verify:spacing` | Checks the spacing floors in every story, at both densities. |
| `pnpm verify:window-edge` | Opens every floating part from a corner of a small window and checks how near the window's edge it comes. |
| `pnpm verify:contrast` | Checks that text can be read in every palette, light and dark. |
| `pnpm verify:appearance` | Checks rendered states that a DOM without layout cannot see. |
