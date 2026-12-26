# The React docs site: design notes

**Stage: mockup**, in light and dark. Drawn in Sketch by
`DocsSite.sketchplugin` from the baseline record, core 5.11.0. The look is the design-system site's
approved direction A, "The prism" (16 December 2026). Meridian's words go in `REVIEW.md`.

## What it keeps

- From the design-system site: the floating Frost header, the Frost section navigation, the current
  item on raised Haze, the footer, and the card whose depth says what each part is for.
- From the ruled redesign of November 2026 (`archive/docs-site-redesign/HANDOFF.md`): the six
  sections, Blocks beside Components, one theme panel that applies to the whole site or to one
  example, a working screen high on the home page, and no comparison with other libraries.

## What is new

- **The card, read as code.** On the home page each line of JSX sits level with the part it draws.
  On a phone the line moves above its part.
- **One panel per example.** The example sits on its own Plastic, inside one Frost panel with its
  controls and its code. Today's page stacks three panels.
- **The navigation folds.** Only the open category lists its pages, so 255 pages are thirteen rows.
- **The components index is live parts,** one tile per category. The two largest categories take
  two columns, so thirteen tiles fill five rows.
- **Theme controls** cover what core carries now: eight palettes, the five overlays and atmosphere,
  with motion, type and direction behind one button.

## Materials (R-9, R-10, c9ob)

Haze never sits on Plastic. Reading plates are raised Haze on Frost. Fields are a dipped Haze well
in a Resin shell. Whatever opens something is Resin. The home page's
"Plastic" chip, the known break (c29te), is not in this design.

## Stand-ins

- Display type above 32pt (40 to 72 here), in the record's display style.
- The site header with its section links, and the footer. The record draws an app bar with a title
  and icons only.
- The working screen and its figures are sample content.

## Baseline needs

The same as the design-system site listed on 16 December: website display sizes, a footer, and a
header with section links.

## Our calls, open to change

- Prism as the resting palette, because it is Prismata's default. The design-system site rests on
  Graphite, so the two are easy to tell apart.
- The headline, "React components with real depth."
- GitHub moves from the header to the footer. Each component page keeps a Source button.
- Category order: actions and inputs first.

## Checked

- By script: no text is closer than 8pt to its surface's edge. The script also reports two false
  cases: the baseline's key caps and quantity box, whose text boxes span the whole part, and the
  page title behind the phone's theme sheet.
- By eye: all eighteen boards, light and dark.
- Not yet: tablet width and the states of each part. Also the Get started, Blocks, Surfaces, Guides and
  Platforms pages. They follow these templates and come at the draft stage.
