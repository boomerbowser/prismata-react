# The React docs site: design notes

**Stage: draft, approved** on 26 December 2026, in light and dark, with the build plan. Drawn in Sketch by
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
- **Theme controls** cover what core carries now. All eight palettes and five overlays are in view,
  and the choices people change less often sit behind one button.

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

One more, found while building the frame: core's navigation entry has no pressed state, though the
baseline draws one (05 Navigation, `navEntry`, dipped). The site paints it from core's tokens until
core carries it.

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
- By eye: all forty-two boards, light and dark.
- The script's other reports are block previews, which are the baseline's own boards shrunk to a tile.

## The draft stage

It adds tablet width for the home and Button pages, the Props and Accessibility tabs, Installation, a
guide, Surfaces, Blocks, Platforms, search, the phone menu, and a board of states for the parts the
site adds. The states are the baseline's: convex on hover, dipped when pressed, and a ring for the
keyboard only.

- Block previews are the baseline's cells, so some show a note or a dashed bound from its boards. The
  built site shows the real blocks.
- Library names and statuses come from core's registry. Prismata React's own page is the only link.

## Built: the frame (step 1)

No board draws these, so they are our calls, open to change:

- On a tablet the menu is 400px wide, at the end of the window. A phone's follows its board.
- Between 721 and 1279px the theme panel floats over the page's end. A phone gets the board's
  sheet, and a wider window the board's column.
- "More" opens inside the panel. It holds what its label says, and seven older choices that no board
  places: your own colour, where the light falls, Frost tint, material effects, reduce transparency,
  graphics, and what is behind the examples. A saved one still applies, so each needs a control.
- Version numbers moved from the old header to the footer.
- Counts are pages. A part with no page of its own is counted with its parent.
- Search keeps the library's command palette: each description sits under its name, where the board has
  it at the end of the row.
- The index pages keep the section navigation until steps 3 and 4 give them the boards' wide layout.

## Built: component pages (step 2)

Calls the boards leave open:

- Each example has a round Theme button beside Copy. The board has no way to pick one example, and the
  panel's "This example" needs one. Pressing that choice in the panel picks the example in view.
- "When to use it" comes after the first example. Boards show no such section, and every page has the text.
- Materials, states and included parts moved from the top of the page to the end of Props.
- Accessibility ends with "Good to know", from each page's own notes. The board's "What you still test"
  needs words nobody has written for 255 pages.
- Related pages are links in one panel, and the previous and next pages are two buttons.
- A page's tabs have no panel of their own. The library's do, because the baseline draws one, and
  Frost inside Frost reads as neither.
- An example too wide to sit beside its controls has the row to itself, with the controls below.
- Long code shows eight lines, with a button under it for the rest.

Live controls are on every page whose component has two or more simple choices that change something
you can see. The plan counted 98 props entries, some of which share a page. `scripts/play-index.ts`
says which props it leaves out, and why.

## Built: home, components index and installation (step 3)

Calls the boards leave open, or where the built page differs from its board:

- The card's field shows its label. The board draws only the placeholder, but the line beside it says
  `label="Invite"`, and that line has to be true of what a reader copies.
- `<Card>` and `</Card>` are not beside the card on a wide window. Its frame is a `Workspace` pane, and
  the phone and tablet boards leave those two lines out as well.
- The card's buttons are at rest. The board shows them hovered and pressed. The real ones do that when
  a reader uses them.
- The code beside the card uses darker inks than the board in light. On the page's own ground the
  board's two measured 3.8 to 4.3 to 1.
- "5 fewer than yesterday" is quiet text. The library draws a downward trend in red, which would call
  fewer open issues bad.
- A tile opens a page of its own, `/components/actions` and twelve like it, with every component in
  the group and what each is for. No board draws it. It uses the reading table from the Props board.
  Old links such as `/components#actions` go there.
- Typing in "Find a component" shows matches in that same table, in place of the tiles.
- Between a phone and a wide window the tiles take two columns, and the last one takes both.
- The States board draws a tile's hover and press on Resin. These tiles are Frost, and take the same two
  shadows.
- A tile counts components, as the boards do, so Inputs and forms says 52. The navigation counts pages,
  so it says 51: one component shares its parent's page.
- The parts in the tiles can't be pressed. Each tile is one link, and a link can't hold other controls.
- The overlay tile is core's panel and fill, not `Menu`, because the library opens a menu over the page.
- The Media tile's Play is core's primary button in plain markup, because `IconButton` has no primary
  variant. The library needs one.
- Each framework keeps one line of its own under the tabs.

Gone with the old pages: the Plastic, Frost and Resin picture, the four reasons, the category counts,
"View the code for this screen", the alpha notice, and the table of entry points. The Blocks page and
the rich text page say how to import from the other two entry points. The colour wash over the screen
when its palette changes stays.

## Built: guides, surfaces, blocks and platforms (step 4)

Four boards cover this step: Theming, Surfaces, Blocks and Platforms, on a desktop. These are our calls
for the rest, or where a page differs from its board:

- No board draws the other five guides, a surface's page or a block's page. They use the
  component page's template.
- Tablet and phone widths follow the components index: two columns, then one.
- Theming has one section the board doesn't list, "Part of a page", for a theme inside a theme. Its
  table holds all fifteen choices, where the board shows five.
- Tokens fold into groups. Open, the 312 names ran to about 5,000 pixels.
- Live tiles replace the table of palettes and their hex values.
- Core still publishes `mirage`, the overlay's old name. Its page keeps its address and is listed nowhere.
- A surface's specimen stands in a Frost frame when it is Haze or Stone, as the board draws both. No
  board has the stripe of colour that was behind each specimen, so it is gone.
- A block's tile is the real block, drawn smaller. Two that start closed are shown
  open, and the search has results, as on the board. A block too tall for its tile runs off the end.
- Blocks lose the word "block" from their names, as on the board: "Auth block" is now "Auth".
- A block's page keeps everything it had. "Built from" moved to the end.
- Motion's list picks its group from a menu. Ten choices in a row didn't fit a phone.
- Core's registry has no name for the SwiftUI and Compose libraries, and doesn't say where any library
  runs. Those words are the board's, in `apps/docs/lib/platforms.ts`. Core needs both.
- Forms has a working form. It checks what you type and sends nothing.

Also fixed on the way: the icon button's live controls still offered `resin`, the neutral button's old
name, because the script that reads props stopped at a comment inside a list of choices.

## Built: checks and clean-up (step 5)

- `apps/docs/scripts/check-site.ts` opens every built page at five widths, and one page of each kind in
  every palette and mode. CI first makes it catch planted faults.
- What stands inside an example is the library's, whose own gates measure its text. Only its materials
  are looked at here.
- Highlight and Overlay badge had Haze straight on Plastic in their examples. Both now stand on Resin,
  as the baseline draws them.
- The browser tab shows core's icon.
- A page may take 200 KB of the export, down from 275. It takes 171.
