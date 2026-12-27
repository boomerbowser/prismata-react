# Building the docs site's redesign

The design is in `design/docs-site/` and was approved on 26 December 2026 with code below each example. This plan says how it gets built. Meridian approved it, with the forty-two boards, on 26 December 2026.

## Rules for the work

- The boards are the reference. Each page is compared with its board at 1440, 768 and 390, light and dark, before its pull request opens.
- The site uses Prismata React's own components. If one can't do what a board shows, the library is fixed, or the need goes to Core & Baseline. The site doesn't draw its own version.
- Haze never sits on the coloured page (c9ob). Today it does in about twenty places: the home chip, the cards, the code blocks and every table. All of them get a Frost panel.
- Addresses stay the same, so links to the site keep working.
- The export stays under its size budget.
- Each step is a pull request into `realign/core-4`, and each waits for Meridian's word to merge.

## Steps

**1. The frame.** Header, navigation that folds by category, page contents, footer, the phone and tablet menu, search, and the theme panel. The panel takes its choices from core: eight palettes, five overlays, and atmosphere from 15 to 100. Settings a reader has already saved still load.

**2. Component pages.** One panel holds each example with its controls and code. The Props and Accessibility tabs follow their boards. This covers 255 pages, all built from the same template. An example writes out a theme only when the reader gives it one of its own, which takes about 150 KB off a page like Button.

**3. Home, components index and installation.** The card with its code, the working screen, the thirteen category tiles, and the three installation steps.

**4. Guides, surfaces, blocks and platforms.** The same templates. The text is brought up to date in this step: it still says six palettes, calls the overlay Mirage, and offers the old `resin` name for the neutral button.

**5. Checks and clean-up.** A new check runs in CI on the built site: no Haze straight on the page, no text closer than 8px to its surface's edge, readable text in all eight palettes, and nothing wider than the screen from 320 up. The old stylesheet and the parts nothing uses are removed. The size budget comes down to what the new site needs. The phone gets a look on the Pixel 6 Pro, taking turns with the other sessions.

Step 1 comes first because every page sits in the frame. Steps 2 to 4 follow in order, so that two of them never change the shared parts at once.

## Going live

The new site replaces the current one when `realign/core-4` merges into `main`. That needs its own go-ahead.

## Stand-ins

The baseline doesn't draw a website's largest type, a header with section links, or a footer. The site carries them in its own stylesheet, as the design-system site does, and they stay listed as needs for Core & Baseline.

## The question, answered

A, on 26 December 2026.

**Q-1. Which component pages get live controls?** Only Button has them today.

- **A (recommended).** Every component with at least two simple choices, such as a variant or an on/off prop. That is 98 of the 302 props entries, and the controls are generated from the props data, so they can't go out of date.
- **B.** Only pages where someone writes the controls by hand, starting with the most used.
