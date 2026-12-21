# Prismata React 4.0: inventory and gap plan

21 December 2026. Branch `realign/core-4` (draft boomerbowser/prismata-react#30), measured against `@prismata/core` 4.0.0 as published. It follows Stage 7's handoff (`core-next/proposals/2026-12-20-stage-7-react-handoff.md`) and the B-7 report beside it.

## What changed since the handoff

- Core #39 merged on 21 December, and `@prismata/core` 4.0.0 is published under `latest`. Core never published 4.0.0-alpha.2, and npm's `next` tag still names 4.0.0-alpha.1. React now pins `4.0.0` exactly. No tarball is needed.
- On 4.0.0, React's own suite passes as it stands: lint:tokens, typecheck, test:scripts, verify:stories, vitest (430 files, 2,131 tests) and Jest. The two theme tests that failed on alpha.1 pass.
- `apps/docs` still pins 4.0.0-alpha.1, so the workspace installs two copies of core. Phase 2 moves it to 4.0.0 together with the library.
- Follow Prismata (`.github/workflows/follow-prismata.yml`) has tried to move `main` (still on core `^3.2.2`) to 4.0.0 twice since the release, and failed both times, leaving `follow-prismata/4.0.0-*` branches behind. It will keep failing every hour until #30 lands. That is expected: `main` is 3.x code.

## Inventory

The component model holds 284 components in 14 categories. React exports 282 of them. `terminal` and `border-beam` are recorded as not applicable, and the model marks every component `prismata` for web, so those two need the B-8 availability vocabulary instead of a silent gap.

| Category | Components | With a state the material bends in | Scrolling without `.pr-scroll-area` | `mirage` mentions |
|---|---:|---:|---:|---:|
| actions | 9 | 8 | 0 | 0 |
| overlays | 11 | 2 | 3 | 5 |
| inputs | 52 | 52 | 8 | 0 |
| feedback | 15 | 9 | 0 | 5 |
| navigation | 17 | 12 | 2 | 4 |
| layout | 14 | 1 | 1 | 0 |
| typography | 17 | 3 | 0 | 0 |
| data-display | 36 | 25 | 2 | 0 |
| utility | 25 | 11 | 0 | 5 |
| media | 5 | 4 | 1 | 3 |
| charts | 24 | 2 | 1 | 0 |
| commerce | 24 | 16 | 0 | 1 |
| blocks | 20 | 19 | 1 | 2 |
| screens | 15 | 6 | 0 | 0 |

Across the 284, the model names 93 components with a quiet state, 81 dipped, 70 signal, 59 held, 3 lift and 1 raised. A component counts once in each family it uses.

The components that scroll their own region without core's scroll area are `select`, `native-select`, `combobox`, `autocomplete`, `multi-select`, `cascader`, `mentions`, `rich-text-surface`, `menu`, `submenu`, `context-menu`, `command-palette`, `lightbox`, `floating-window`, `carousel`, `code`, `chart-surface`, `app-shell` and `search-block`.

### Findings that shape the work

#### 1. States reach core through the DOM first

Core styles native and ARIA states (`:hover`, `:disabled`, `[aria-pressed]`, `[aria-selected]`, `[aria-checked]`, `[aria-busy]`, `[aria-current]`) and also `[data-prismata-state=…]` (P-40 A). Only Button sets the attribute today. React does not need the attribute where an ARIA or native state already reaches core's selector. It needs it for states that have none, and for drawing a named state on demand, as Button's `state` prop does.
#### 2. The attribute's values are not `stateFamilyFor()`'s values

Core's stylesheet keys on `rest`, `convex`, `dipped`, `selected`, `held`, `quiet`, `raised`, `lift`, `focus` and `signal`. `selected` alone carries 11 rules, the selected tint among them. `stateFamilyFor()` returns one of the ten families, and it has no `selected`: a chip's, a tab's or a checkbox's selected state comes back `dipped`. Writing the function's result straight into the attribute would drop the tint from every selected control. React's wiring maps a family to the attribute: a selection state (`selected`, `checked`, `on`, `current`) writes `selected`, and every other state writes its family.
#### 3. React's own stylesheets can override core's new geometry

A CSS module is unlayered, and core's rules sit in `@layer prismata.*`, so any module declaration wins. There are 461 declarations of padding, height, border, outline or box-shadow across 137 module files and partials. Each one that touches something core 4.0 changed needs a look. That covers the 48pt button with 12pt block padding, the rim drawn as an inset layer with no border, 48pt planes with 44pt round actions 2pt in, 21px and 33px field wells and shells, the 12pt field rim (R-50), the focus ring 2pt outside, and 6pt scrollbars. One example: `_field.scss` writes its own focus ring (`outline` plus `box-shadow: var(--pr-focus-ring)`) on the field shell, which replaces the shell's whole shadow list while focused.
#### 4. `mirage` is mostly naming, not behaviour

There are 77 mentions in 46 files. Core 4.0.0 still ships `.pr-mirage`, `--pr-mirage-fill` and the `mirage` and `mirage-out` presets as deprecated aliases. React's preset aliases already warn once (`src/motion/deprecatedPresets.ts`). What is left is class names in SCSS (Tour, Scrim, CommandPalette, LoadingOverlay, Lightbox, Drawer, OnboardingBlock), stories, comments and the docs site.
#### 5. Part hierarchies can't be checked by text

The model gives each component's parts in the boards' layer names (Shell, Well, Pad, Frame, Option). React's DOM names them with core's classes, or with none where core keys on the element. Comparing the two takes a rendered check: each React component rendered beside the design-system site's specimen of the same component and state, the way `sites/design-system/tools/alignment-sheet.mjs` already places a specimen beside its board cell.

## The work, in order

#### Phase 2: foundation (one PR, #30)

- Pin 4.0.0 in the library and `apps/docs`.
- Add a shared `usePrismataState` helper over `stateFamilyFor()` with the mapping in finding 2.
- Clear the module declarations that fight core 4.0's geometry (finding 3), starting with `_field.scss` and the action planes.
- Rename `mirage` classes and copy to `overlay`. Keep the deprecated public names, warning once.
- Add the S-13 spacing gate to React's suite, plus the 12pt field rim on every input, select and commerce field.
- Run every existing visual and theme test across the 8 palettes in both modes.

#### Phase 3: categories (one PR per category, in the model's order)

- actions, overlays, inputs, feedback, navigation, layout, typography, data-display, utility, media, charts, commerce, blocks, screens.
- For each component: its parts, framing (R-9, R-10), states and attribute, `.pr-scroll-area` where it scrolls, `.pr-applied`, `[aria-busy]`, `.pr-overlay-arrow`, icons (R-65), and a rendered check beside the site's specimen in every state.
- `terminal` and `border-beam` get their B-8 availability entry.

#### Phase 4: conformance

Point the B-7 runner at React's rendered scenes: exact values within 0.01px or 1/255, 160 of 160 depth signs, light within 1.0 L\*, dark within 1.5 L\*, the 27 readings ruled as drawn (R-51 1a), loading and skeleton motion, and 20 of 20 overlays. Glass is held to the closest approximation, with full parity left to D-43 (c49v3).

#### Phase 5: the docs site

Once the library passes (c28dm). This covers the theme controls (8 palettes, the overlay choice, atmosphere 15 to 100), the 7B hero chip (c29te), and component pages and stories for 4.0.

## Questions for Meridian

These are API and process calls, not baseline values. React follows the baseline wherever it draws something.

#### R4-1. Button's default variant

React calls it `resin`. The model calls it `neutral`, beside primary, secondary, quiet and danger.

- A (recommended): rename it `neutral`, and keep `resin` as a deprecated alias that warns once.
- B: keep `resin`.
- Z: in your own words.

#### R4-2. How a component draws a named state

- A (recommended): every stateful component takes Button's optional `state` prop (`PrismataStateFamily`), and sets `data-prismata-state` itself only where no ARIA or native state reaches core.
- B: one `<PrismataState>` wrapper instead of a prop on each component.
- Z: in your own words.

#### R4-3. How long the deprecated `mirage*` names live in React

- A (recommended): until `@prismata/react` 1.0, warning once.
- B: remove them in this release, since React is an alpha.
- Z: in your own words.

#### R4-4. Version and pull requests

- A (recommended): React keeps its own version line. This work ships as `0.3.0-alpha.1` under the `alpha` tag. #30 carries Phase 2, and each category gets its own PR into `realign/core-4`.
- B: move React to `4.0.0-alpha.N` to match core.
- Z: in your own words.

#### R4-5. Threads

The brief asks one engineer to carry all five phases. c23km asks that a large staged brief be split across threads.

- A (recommended): this thread does Phase 2 and the actions category, then hands each later group of categories to a fresh thread that starts from this plan.
- B: one thread runs all five phases end to end.
- Z: in your own words.
