/* What a state looks like, read from resolved computed style in a real browser.
 *
 * R-11: jsdom tests semantics and the parts of CSS that are not colours, axe
 * tests the tree, `verify-targets` measures geometry and `verify-behaviour`
 * drives the page. This script checks what a state looks like. Every Prismata
 * state is expressed through a custom property, and jsdom returns those
 * unresolved: `color` on a themed element reads as the literal text
 * `var(--pr-primary)`. So this check cannot live with the unit tests.
 *
 * `published-properties.test.tsx` catches an undefined property, such as a
 * `--pr-focus-core` or `--pr-focus-ring` read by a field and defined by nothing.
 * It does not catch a control that has no rule at all; this script does.
 *
 * Every assertion here is a relationship, never a value. R-11: "a gate that
 * asserts a colour is a gate that fails on a palette change". So: the focused
 * control differs from the same control unfocused; the selected row is heavier
 * than its neighbour; the disabled control differs from its enabled state in
 * something besides opacity. None of those name a colour, and each is false as
 * soon as its rule disappears.
 *
 *   node scripts/verify-appearance.ts
 *   STORYBOOK_GLOBALS='palette:prism;mode:dark' node scripts/verify-appearance.ts
 */
import { chromium } from 'playwright';

const ORIGIN = process.env['STORYBOOK_ORIGIN'] ?? 'http://127.0.0.1:6006';

const GLOBALS = process.env['STORYBOOK_GLOBALS'] ?? '';

const story = (id: string): string => `${ORIGIN}/iframe.html?id=${id}&viewMode=story${GLOBALS && `&globals=${GLOBALS}`}`;

const failures: string[] = [];
const checks = [];
const record = (what: string, ok: boolean, detail: string): void => {
  checks.push(what);
  if (!ok) failures.push(`${what}: ${detail}`);
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.setDefaultNavigationTimeout(90_000);

const open = async (id: string, ready: string): Promise<void> => {
  await page.goto(story(id), { waitUntil: 'networkidle' });
  await page.waitForSelector(ready, { timeout: 45_000 });
  await page.waitForTimeout(400);
};

/* ------------------------------------------------- a dialog opens where it can be read */

/* Prismata's `.pr-dialog` is fixed, which centres a native `<dialog>` because the
   browser gives a modal one `inset: 0` and auto margins. React Aria's surface is
   not a `<dialog>`, so with the class alone it keeps `position: fixed` with no
   offsets and sits at its static position: top-left corner at the middle of the
   screen, half of it past the right edge on a phone. The material gate cannot
   see this. So: the surface is inside the viewport, centred, and at its reading
   measure where there is room for it. */
for (const [width, height, what] of [[1280, 900, 'at a desktop width'], [375, 812, 'at a phone width']] as [number, number, string][]) {
  await page.setViewportSize({ width, height });
  await open('overlays-dialog--default', '#storybook-root button');
  await page.getByRole('button', { name: 'Open dialog' }).click();
  await page.waitForSelector('[role="dialog"]');
  await page.waitForTimeout(700);
  const box = await page.evaluate(() => {
    const r = document.querySelector<HTMLElement>('[role="dialog"]')!.getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width };
  });
  const inside = box.left >= 0 && box.top >= 0 && box.right <= width && box.bottom <= height;
  const centred = Math.abs((box.left + box.right) / 2 - width / 2) <= 2 && Math.abs((box.top + box.bottom) / 2 - height / 2) <= 2;
  record(`a dialog opens inside the viewport and centred ${what}`, inside && centred,
    `the surface spans ${Math.round(box.left)}-${Math.round(box.right)} x ${Math.round(box.top)}-${Math.round(box.bottom)} in a ${width}x${height} viewport`);
  if (width > 600) record(`a dialog reaches its reading measure ${what}`, Math.round(box.width) === 560, `the surface is ${Math.round(box.width)}px wide, not 560`);
}
await page.setViewportSize({ width: 1280, height: 900 });

/* ------------------------------------------------- one location dot, Prismata's */

/* Prismata 2.3.0 draws the navigation entry's location dot on `.pr-nav-item`
   itself (D-22): a `::before` on `aria-current`, inside the entry's own padding.
   A dot drawn by NavLink as well would make two, and no other check here would
   notice, because each is correct in isolation. So: the current link paints
   exactly one dot, Prismata's; the others paint none; and a label starts at the
   same inline offset in its link whether or not that link is current. */
{
  await open('navigation-links--destinations', '#storybook-root a.pr-nav-item');
  const links = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#storybook-root a.pr-nav-item')].map((link) => {
    const before = getComputedStyle(link, '::before');
    const painted = before.content !== 'none' && before.display !== 'none' && before.backgroundColor !== 'rgba(0, 0, 0, 0)';
    /* A dot drawn by an element: a small, round, filled child with no text. */
    const own = [...link.querySelectorAll<HTMLElement>('*')].filter((el) => {
      const r = el.getBoundingClientRect(); const c = getComputedStyle(el);
      return !el.textContent.trim() && el.tagName !== 'svg' && !el.closest<HTMLElement>('svg') && r.width > 0 && r.width <= 10 && r.height <= 10
        && c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.borderRadius.startsWith('50%');
    }).length;
    const label = [...link.querySelectorAll<HTMLElement>('span')].find((el) => el.children.length === 0 && el.textContent.trim());
    return {
      current: link.getAttribute('aria-current') !== null,
      painted, own,
      labelOffset: label ? Math.round(label.getBoundingClientRect().left - link.getBoundingClientRect().left) : null,
    };
  }));
  const current = links.filter((one) => one.current);
  const others = links.filter((one) => !one.current);
  record('a current navigation link paints one dot, Prismata\'s, and no other link paints one',
    current.length > 0 && current.every((one) => one.painted && one.own === 0) && others.every((one) => !one.painted && one.own === 0),
    JSON.stringify(links));
  const offsets = new Set(links.map((one) => one.labelOffset));
  record('a navigation link\'s label starts at the same offset whether or not it is current', offsets.size === 1, JSON.stringify(links));
}

/* ------------------------------------------------- an indicator shows what its host says */

/* `Indicator` is Prismata's `.pr-indicator` from 2.3.0 (R-25): a glyph that its
   host's own state switches, rather than a colour set by a prop. So the check is
   the relationship: each mark shows the glyph its host calls for, and nothing
   on a host that does not carry the state. The field glyphs reach a
   `div` shell only from 2.3.0 (D-27), which is what the three field rows are. */
{
  await open('data-display-indicator--the-vocabulary', '#storybook-root .pr-indicator');
  const marks = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#storybook-root .pr-indicator')].map((mark) => {
    const shown = getComputedStyle(mark).display !== 'none';
    return { host: (mark.parentElement!.textContent || mark.parentElement!.querySelector<HTMLElement>('input')?.getAttribute('aria-label') || '').trim(), shown, glyph: shown ? getComputedStyle(mark, '::after').content : null };
  }));
  const want = [['Current', '"●"'], ['Not current', null], ['Busy', '"…"'], ['Idle', null], ['At rest', '"○"'], ['Required', '"*"'], ['Invalid', '"!"']];
  const got = marks.map((m) => [m.host, m.glyph]);
  record('an indicator shows the glyph its host\'s state calls for, and nothing on a host without the state',
    JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}`);
}

/* ------------------------------------------------- a slider's thumb sits on its track */

/* React Aria places the thumb with an inline `translate(-50%, -50%)` and a
   `left`, and no `top`: it expects the stylesheet to put the thumb's top at the
   middle of the track for the vertical half of that translate to centre it. If
   the track centres the thumb with flex instead, the translate lifts the thumb by
   half its own height (13px above the rail), and jsdom has no layout to show it.
   Measured on the plain sliders and on the transport. */
for (const id of ['inputs-choice-and-range--ranges', 'media-video-player--default', 'inputs-temporal-colour-and-files--colour']) {
  await open(id, '#storybook-root [class*="_track_"] > [class*="_thumb_"]');
  const off = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#storybook-root [class*="_track_"] > [class*="_thumb_"]')].map((thumb) => {
    const track = thumb.parentElement!.getBoundingClientRect();
    const box = thumb.getBoundingClientRect();
    return Math.round((box.top + box.height / 2) - (track.top + track.height / 2));
  }));
  record(`a slider's thumb sits on its track: ${id}`, off.length > 0 && off.every((by) => Math.abs(by) <= 1),
    `thumb centres are ${off.join(', ')}px from their tracks' centres`);
}

/* ------------------------------------------------- a focus ring exists */

/* Prismata's focus is a crisp 2px primary core at 3px offset inside a four-layer
   feathered halo. Checked as "focusing this changes how it looks, and the change
   includes a real outline", because the core's colour is the palette's and the
   halo's four layers are built from it. */
const FOCUSABLE: [string, string, string][] = [
  ['actions-button--all-variants', 'button:not(:disabled)', 'a button'],
  ['inputs-textinput--default', 'input', 'a text input'],
  ['navigation-tabs-and-breadcrumbs--tab-strip', '[role="tab"]', 'a tab'],
  ['navigation-links--destinations', 'a', 'a navigation link'],
  /* An icon button rather than a checkbox. React Aria's Checkbox wraps a
     visually hidden `<input>` in a `<label>`, so the focusable node has no box
     and the ring is drawn on the label around it. That arrangement needs a case
     of its own. */
  ['actions-icon-group-and-floating--icons', 'button', 'an icon button'],
];

for (const [id, selector, what] of FOCUSABLE) {
  await open(id, `#storybook-root ${selector}`);
  const seen = await page.evaluate((css) => {
    const element = document.querySelector<HTMLElement>(`#storybook-root ${css}`)!;
    if (!element) return null;
    const read = () => {
      const s = getComputedStyle(element);
      return {
        outlineStyle: s.outlineStyle,
        outlineWidth: s.outlineWidth,
        outlineColor: s.outlineColor,
        outlineOffset: s.outlineOffset,
        boxShadow: s.boxShadow,
      };
    };
    const resting = read();
    element.focus();
    /* `:focus-visible` follows the heuristic for how focus arrived, and a
       scripted `.focus()` on a non-text control does not always satisfy it.
       Forcing it would test the rule rather than the component, so the keyboard
       route is used and the element is checked for actually having focus. */
    return { resting, focused: read(), hasFocus: document.activeElement === element };
  }, selector);

  if (!seen) { record(`${what} exists to focus`, false, `no ${selector} in the story`); continue; }

  /* Driven from the keyboard rather than scripted, so `:focus-visible` is true
     the way it is for a person. */
  await page.keyboard.press('Tab');
  const focused = await page.evaluate((css) => {
    const element = document.querySelector<HTMLElement>(`#storybook-root ${css}`)!;
    element.focus();
    /* The ring is not always on the focused node, and that is correct. A
       Prismata text field puts `outline: 0` on the bare `<input>` and draws the
       ring on the field shell around it, because the shell is the control a
       person sees and the input is the part of it that takes text. So this
       gate asks whether focusing the element shows a ring, and walks up three
       levels to answer: the control, its shell, and the shell's own wrapper.
       Any further and it could find another control's ring. */
    let node = document.activeElement;
    for (let depth = 0; node && depth < 3; depth += 1, node = node.parentElement) {
      const s = getComputedStyle(node);
      if (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2) {
        return {
          on: node === element ? 'the control' : `an ancestor ${depth} up`,
          outlineStyle: s.outlineStyle,
          outlineWidth: parseFloat(s.outlineWidth),
          outlineColor: s.outlineColor,
          boxShadow: s.boxShadow,
        };
      }
    }
    const s = getComputedStyle(document.activeElement!);
    return {
      on: 'nothing',
      outlineStyle: s.outlineStyle,
      outlineWidth: parseFloat(s.outlineWidth),
      outlineColor: s.outlineColor,
      boxShadow: s.boxShadow,
    };
  }, selector);

  const ringed = focused.on !== 'nothing'
    && focused.outlineStyle !== 'none'
    && focused.outlineWidth >= 2
    && !/^rgba\(0, 0, 0, 0\)$/.test(focused.outlineColor)
    && !focused.outlineColor.includes('var(');
  record(
    `${what} shows a focus ring`,
    ringed,
    `focused, the ring is on ${focused.on}: outline ${focused.outlineStyle} `
    + `${focused.outlineWidth}px ${focused.outlineColor} — Prismata's focus is a crisp 2px core, and a control `
    + 'that reads a property nothing defines paints nothing at all',
  );

  record(
    `${what} looks different focused than at rest`,
    focused.boxShadow !== seen.resting.boxShadow || focused.outlineStyle !== seen.resting.outlineStyle,
    'the computed style is identical focused and unfocused, so whatever rule was '
    + 'written is not reaching this element',
  );
}

/* ------------------------------------------- selection is carried by weight */

/* Prismata's rule, restated by Meridian: selection is label weight alone, never a
   rail and never a check mark. Weight is typographic rather than chromatic, so
   selection never rests on colour, and this can be checked without naming a
   colour. */
const SELECTABLE: [string, string, string, string][] = [
  ['navigation-tabs-and-breadcrumbs--tab-strip', '[role="tab"]', 'aria-selected', 'a tab'],
  ['navigation-links--destinations', 'a', 'aria-current', 'a navigation link'],
];

for (const [id, selector, marker, what] of SELECTABLE) {
  await open(id, '#storybook-root *');
  const seen = await page.evaluate(({ css, mark }) => {
    const all = [...document.querySelectorAll<HTMLElement>(`#storybook-root ${css}`)];
    const on = all.find((e) => e.getAttribute(mark) === 'true' || e.getAttribute(mark) === 'page'
      || e.getAttribute(mark) === 'location');
    const off = all.find((e) => e !== on);
    if (!on || !off) return null;
    const weight = (e: Element): number => parseInt(getComputedStyle(e).fontWeight, 10);
    return {
      selected: weight(on), other: weight(off),
      text: on.textContent ?? '',
    };
  }, { css: selector, mark: marker });

  if (!seen) { record(`${what} has a selected and an unselected specimen`, false, 'the story renders only one state'); continue; }

  record(
    `${what} carries selection in its weight`,
    seen.selected > seen.other,
    `selected weight ${seen.selected} is not heavier than unselected ${seen.other}. `
    + 'Selection is label weight alone in Prismata; if the weight is equal, whatever '
    + 'marks the selected item is doing it with colour or with a shape, and both are '
    + 'withdrawn',
  );
  record(
    `${what} is not marked with a check`,
    !/[✓✔]/.test(seen.text),
    'a check mark means validated or informational in Prismata, never selected',
  );
}

/* ------------------------------- disabled is not distinguished by opacity alone */

/* Opacity lowers contrast against whatever is behind, and on Resin that is a
   coloured atmosphere gradient, so the legibility of a faded control depends on
   the artwork. Something else has to carry the disabled state too. */
const DISABLED: [string, string, string][] = [
  ['actions-button--all-variants', 'button', 'a button'],
  ['navigation-tabs-and-breadcrumbs--with-a-disabled-tab', '[role="tab"]', 'a tab'],
];

for (const [id, selector, what] of DISABLED) {
  await open(id, `#storybook-root ${selector}`);
  const seen = await page.evaluate((css) => {
    const all = [...document.querySelectorAll<HTMLElement>(`#storybook-root ${css}`)];
    const off = all.find((e) => e.hasAttribute('disabled')
      || e.getAttribute('aria-disabled') === 'true' || e.hasAttribute('data-disabled'));
    if (!off) return null;

    const read = (e: Element) => {
      const s = getComputedStyle(e);
      return {
        opacity: s.opacity, color: s.color, backgroundColor: s.backgroundColor,
        borderColor: s.borderColor, cursor: s.cursor, textDecorationLine: s.textDecorationLine,
      };
    };

    /* Compared against itself with the state removed, not against a
       neighbouring control. A neighbour can be a different variant (a quiet
       button beside a Resin one), so `color` and `backgroundColor` would always
       differ and the check could never fail. Toggling the attributes on one
       element isolates the single variable. */
    const marks = ['disabled', 'aria-disabled', 'data-disabled']
      .filter((name) => off.hasAttribute(name))
      .map((name): [string, string | null] => [name, off.getAttribute(name)]);
    const disabled = read(off);
    for (const [name] of marks) off.removeAttribute(name);
    const enabled = read(off);
    for (const [name, value] of marks) off.setAttribute(name, value ?? '');

    return { off: disabled, on: enabled, announced: marks.some(([n]) => n !== 'data-disabled') };
  }, selector);

  if (!seen) { record(`${what} has a disabled specimen`, false, 'the story renders no disabled control'); continue; }

  const besidesOpacity = (['color', 'backgroundColor', 'borderColor', 'cursor', 'textDecorationLine'] as const)
    .filter((property) => seen.off[property] !== seen.on[property]);
  record(
    `${what} shows disabled by more than opacity`,
    besidesOpacity.length > 0,
    `with the disabled state removed, the only computed difference is opacity `
    + `(${seen.on.opacity} → ${seen.off.opacity}). Opacity lowers contrast against `
    + 'whatever is behind the control, and on Resin that is a coloured atmosphere '
    + 'gradient, so it is the one signal whose legibility depends on the artwork',
  );
  record(`${what} announces that it is disabled`, seen.announced, 'no disabled or aria-disabled attribute');
}

/* --------------------------------- the primary action carries the colour */

/* Meridian, 22 September 2026: "the Haze content fill should adopt the primary
 * color, not the rim. The text color will need to be adjusted depending on the
 * primary color."
 *
 * A `background` on the button sits behind the Haze layer, which is an inset
 * fill, so the colour never reaches the label's ground: it shows only as the 8px
 * ring of element background exposed around a white fill, and the primary button
 * looks like every other button.
 *
 * So the assertion is where the paint lands, not what colour it is: the primary
 * button's reading fill differs from a neutral button's, and its ink differs
 * too. Both are false if the fill moves back to the element, and the first is
 * also false when the fill is a tone so close to the shell around it that nobody
 * can see it.
 */
{
  await open('actions-button--all-variants', '#storybook-root button');

  const seen = await page.evaluate(() => {
    const buttons = [...document.querySelectorAll<HTMLElement>('#storybook-root button')];
    const named = (text: string) => buttons.find((node) => node.textContent?.trim() === text);
    const read = (node: Element | null | undefined) => node && ({
      fill: getComputedStyle(node, '::before').backgroundColor,
      ink: getComputedStyle(node).color,
      /* Whether the pad is painted at all, which is how `quiet` differs. */
      pad: getComputedStyle(node, '::before').display,
    });
    return {
      primary: read(named('Primary')),
      plain: read(named('Neutral')),
      quiet: read(named('Quiet')),
    };
  });

  if (!seen.primary || !seen.plain) {
    record('the button story renders a primary and a neutral specimen', false,
      'one of them is missing, so this comparison has nothing to compare');
  } else {
    record(
      'the primary action is tinted in its reading fill, not its perimeter',
      seen.primary.fill !== seen.plain.fill,
      `the primary button's ::before fill is ${seen.primary.fill}, the same as a plain `
      + 'Resin button\'s. The colour is reaching the element behind the Haze layer, where '
      + 'it shows only as the ring left exposed around the inset fill — which is the '
      + 'defect this rule replaced, and it looks identical in the stylesheet',
    );
    record(
      'the primary action takes the ink tested against that fill',
      seen.primary.ink !== seen.plain.ink,
      `the primary button's colour is ${seen.primary.ink}, the same as a neutral `
      + 'button\'s. The fill moved and the ink did not follow it, which is the half of '
      + 'this that contrast depends on',
    );
    record(
      'a quiet button has no reading pad, where every other variant does',
      seen.quiet?.pad === 'none' && seen.plain.pad !== 'none',
      `the quiet button's ::before display is ${seen.quiet?.pad} and a neutral `
      + `button's is ${seen.plain.pad}. Quiet is the one variant that is glass all the `
      + 'way through — the label sits on the material rather than on a protected '
      + 'ground — and the base control rule paints a pad on every button, so one '
      + 'suppressed pseudo-element is all that distinguishes it',
    );
  }
}

/* ------------------------------- a table's header band is actually painted */

/* An unclosed block comment in `DataTable.module.scss` can delete every rule
 * from the header down (column, cell, row, checkbox, resizer, footer), and the
 * compiler accepts it because an unterminated comment is valid CSS. The header
 * then shows the user agent's defaults: 28px tall with 1px of padding.
 *
 * `lint:tokens` counts comment delimiters, which catches that cause. This
 * checks the symptom, for any cause: a table whose header is not painted
 * differently from its body has no header band. It is a relationship, not a
 * colour, so it survives a palette change.
 */
{
  await open('data-display-data-table--default', '#storybook-root [role="grid"]');

  const seen = await page.evaluate(() => {
    const header = document.querySelector<HTMLElement>('#storybook-root [role="columnheader"]')!;
    const cell = document.querySelector<HTMLElement>('#storybook-root [role="rowheader"], #storybook-root [role="gridcell"]')!;
    /* Core draws the band on the cell's `::before`, so that the cells share one shape. */
    const read = (node: Element | null | undefined) => node && ({
      background: getComputedStyle(node, '::before').backgroundColor,
      colour: getComputedStyle(node).color,
      padding: getComputedStyle(node).padding,
      height: Math.round(node.getBoundingClientRect().height),
    });
    return { header: read(header), cell: read(cell) };
  });

  if (!seen.header || !seen.cell) {
    record('the data table renders a header and a body cell', false, 'one of them is missing');
  } else {
    record(
      'a table header band is painted, and differs from the body',
      seen.header.background !== seen.cell.background && seen.header.colour !== seen.cell.colour,
      `the header's background is ${seen.header.background} and a body cell's is `
      + `${seen.cell.background}; their inks are ${seen.header.colour} and ${seen.cell.colour}. `
      + 'A header that matches its body is a header whose rule is not reaching it',
    );
    record(
      'table cells carry the padding the stylesheet gives them',
      seen.header.padding !== '1px' && seen.header.height > 40,
      `the header's padding is ${seen.header.padding} and it is ${seen.header.height}px tall. `
      + '`1px` is the user agent\'s default for a `th`, which is what shows through when the '
      + 'rule that should be there is not',
    );
  }
}

/* ------------------------------------------ a chart is not a thousand icons */

/* `prismata.css` styles the element: `svg { width: 20px; height: 20px; fill:
 * none; stroke: currentColor; stroke-width: 1.8 }`. That is right for the icons
 * Prismata ships and wrong for every other drawing, and a consumer loading the
 * stylesheet gets it either way (the D-1 hazard).
 *
 * All five declarations reach a chart and each breaks something different. Two
 * of the effects cannot be seen in a unit test: a spark line comes out twenty
 * pixels square, because a CSS `width` outranks the `width` attribute; and every
 * wedge, bar and cell takes a one-and-a-bit pixel outline in the body ink,
 * inherited from an ancestor rather than set on the mark, so the mark's own
 * rules do not explain it.
 *
 * Both are checked against the element, to confirm what the browser did with
 * `charts/_svg.scss`. */
{
  await open('charts-pie-chart--default', '#storybook-root svg');
  const wedge = await page.evaluate(() => {
    const path = document.querySelector(
      '#storybook-root svg[role="group"] [role="graphics-symbol"] path',
    );
    /* The canvas, not the first svg on the page. A legend's swatches are svgs
       too, and they are icon-sized, so taking the first one would
       report the swatch's 20px as the plot's width and fail a correct chart. */
    const svg = document.querySelector<HTMLElement>('#storybook-root svg[role="group"]')!;
    return {
      stroke: path ? getComputedStyle(path).stroke : null,
      fill: path ? getComputedStyle(path).fill : null,
      svgWidth: svg ? Math.round(svg.getBoundingClientRect().width) : 0,
    };
  });

  record(
    'a chart mark is not outlined by the icon reset',
    wedge.stroke === 'none',
    `a wedge's stroke is ${wedge.stroke}. Nothing in the chart's own stylesheet strokes it — `
    + 'that is `svg { stroke: currentColor }` from `prismata.css`, inherited through the '
    + 'canvas, and it draws a body-ink outline round every filled mark in the library',
  );
  record(
    'a chart mark still paints its own fill',
    wedge.fill !== 'none' && wedge.fill !== null,
    `a wedge's fill is ${wedge.fill}. The icon reset also sets \`fill: none\`, and a chart `
    + 'that resets the stroke without the fill is a chart of invisible marks',
  );
  record(
    'a plot is as wide as it was measured, not as wide as an icon',
    wedge.svgWidth > 200,
    `the plot's svg is ${wedge.svgWidth}px wide. \`svg { width: 20px }\` outranks the width `
    + 'attribute, so a chart that does not override it is drawn at icon size',
  );

  await open('charts-spark-line--default', '#storybook-root svg');
  const spark = await page.evaluate(() => {
    /* A spark line draws no surface and so has no `role="group"` canvas: it is
       the whole story, and the first svg on the page is the right one. */
    const svg = document.querySelector<HTMLElement>('#storybook-root svg')!;
    const path = document.querySelector<HTMLElement>('#storybook-root svg path')!;
    const box = svg?.getBoundingClientRect();
    return {
      width: box ? Math.round(box.width) : 0,
      height: box ? Math.round(box.height) : 0,
      stroke: path ? getComputedStyle(path).stroke : null,
    };
  });
  record(
    'a spark line is the size it was asked for',
    spark.width > 40 && spark.height < 40 && spark.height > 8,
    `the spark line is ${spark.width}x${spark.height}. Twenty by twenty is the icon reset `
    + 'winning over the width and height attributes',
  );
  record(
    'a spark line draws its own stroke',
    spark.stroke !== 'none' && spark.stroke !== null,
    `the spark line's path stroke is ${spark.stroke}`,
  );
}

/* --------------------------------------------- a label on a mark is readable */

/* A series colour clears 3:1 against the chart's ground, which is the floor a
 * mark owes. A label written on that mark owes 4.5:1 against the mark, and
 * nothing gives it that: the series colours are all drawn at one lightness, and
 * neither of a palette's inks reaches 4.5 on it. Prismata's answer is Stone, and
 * this checks that Stone is behind the label. With the wrong `paint-order` the
 * halo is drawn on top of the glyphs instead, which looks like a bolder label
 * and cannot be read. */
{
  await open('charts-treemap--default', '#storybook-root text');
  const label = await page.evaluate(() => {
    const text = document.querySelector(
      '#storybook-root svg[role="group"] [role="graphics-symbol"] text',
    );
    if (!text) return null;
    const style = getComputedStyle(text);
    return {
      paintOrder: style.paintOrder,
      stroke: style.stroke,
      strokeWidth: style.strokeWidth,
      fill: style.fill,
    };
  });
  record(
    'a label on a mark is backed rather than written straight onto it',
    label !== null && label.stroke !== 'none' && Number.parseFloat(label.strokeWidth) > 1,
    `the label's backing is ${label?.stroke} at ${label?.strokeWidth}. Without it the ink sits `
    + 'directly on a series colour, where no ink in any palette clears 4.5:1',
  );
  record(
    'the backing is behind the label, not over it',
    label !== null && /stroke/.test(label.paintOrder),
    `paint-order is ${label?.paintOrder}. The default draws the stroke over the fill, which `
    + 'thickens the glyphs with the backing colour instead of haloing them',
  );
}

/* ------------------------------------- the second channel survives forced colours */

/* Forced colours is the one condition under which colour is not available at
 * all, so it is the only condition in which "distinguishable without colour
 * alone" is tested. Two charts, because they answer it in two ways: a line has
 * a categorical second channel (the dash), and a heatmap has an ordered one,
 * where a dash would say nothing about how much.
 *
 * Only a gate that emulates this mode finds defects such as a measured zero and
 * a missing measurement drawing identically, or an axis of counts running to
 * −100. */
{
  await page.emulateMedia({ forcedColors: 'active' });

  await open('charts-line-chart--default', '#storybook-root svg path');
  const dashes = await page.evaluate(() => [...document.querySelectorAll(
    '#storybook-root svg[role="group"] path',
  )]
    .map((path) => getComputedStyle(path).strokeDasharray)
    .filter((dash) => dash && dash !== 'none'));
  record(
    'a line series past the first is dashed, so it reads with no colour at all',
    dashes.length > 0,
    'no path in the line chart has a stroke-dasharray. With forced colours every '
    + 'series is CanvasText, so the dash is the whole of what separates them',
  );

  await open('charts-heatmap--default', '#storybook-root [role="graphics-symbol"]');
  const cells = await page.evaluate(() => {
    const seen = new Set();
    for (const cell of document.querySelectorAll(
      '#storybook-root svg[role="group"] [role="graphics-symbol"]',
    )) {
      /* Cells with no measurement are excluded. They are drawn at a fixed size
         by a rule of their own, so counting them would let this check pass on
         "some cells are empty and some are not", which is also true of a heatmap
         whose intensities have all collapsed to one size. */
      if (cell.hasAttribute('data-empty') || cell.hasAttribute('data-missing')) continue;
      const fill = cell.querySelector<HTMLElement>('rect, path')!;
      if (!fill) continue;
      seen.add(getComputedStyle(fill).scale);
    }
    return [...seen];
  });
  record(
    'heatmap cells at different intensities are different sizes',
    cells.length > 2,
    `the measured cells compute ${cells.length} distinct scale(s): ${cells.join(', ')}. `
    + 'Forced colours takes the intensity ramp away, so a cell that does not shrink with '
    + 'its value carries no quantity at all',
  );

  await page.emulateMedia({ forcedColors: 'none' });
}

/* ------------------------------ an activity indicator turns where it is drawn */

/* Two claims about the feedback slice that no unit test can reach, because both
 * are facts about resolved CSS in a running engine.
 *
 * First, an SVG arc rotated with `rotate` and `transform-origin` does not turn
 * about the circle it was drawn on: `transform-box: view-box` resolves the
 * origin against the SVG viewport rather than against the user space `arcPath`
 * draws in, and every combination of the two was measured sending the arc into
 * orbit around its own ring, by 15px at best and 103px at worst, entirely
 * outside the box the ring occupies. So the canvas is turned instead, because it
 * is an ordinary CSS box where `50% 50%` means what it says. The check is
 * containment rather than a stationary centre: a sixth of a circle sweeping
 * round its middle moves its own bounding box, and an orbiting one leaves the
 * ring.
 *
 * Second, the reduced-motion fallback the catalogue asks the indeterminate
 * components for. The check is not "the animation is gone": `prismata.css`
 * carries a global `animation: none !important` under reduced motion, so that
 * check passes with this component's own rules deleted (measured). What the
 * component owns is what is left when the movement stops. A travelling segment
 * frozen at two fifths of the track reads as forty per cent, a measurement
 * nobody took, so the rule fills the track instead, and this checks that rule. */
{
  /* The ring and the bar are core's now (`.pr-progress-ring`, `.pr-progress`), and
     so are the turning arc and the still segment under reduced motion (the
     baseline holds a 40% segment centred). What this component owns is that it
     hands an unknown length to core: no value, and core's class on the element. */
  const motion = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
  });
  const still = await motion.newPage();
  for (const [what, id, cls] of [
    ['ring', 'feedback-ring-progress--indeterminate', 'pr-progress-ring'],
    ['bar', 'feedback-progress--indeterminate', 'pr-progress'],
  ] as const) {
    await still.goto(story(id), { waitUntil: 'networkidle' });
    await still.waitForSelector(`#storybook-root [role="progressbar"].${cls}`);
    const seen = await still.evaluate(() => {
      const el = document.querySelector<HTMLElement>('#storybook-root [role="progressbar"]')!;
      return {
        value: el.getAttribute('aria-valuenow'),
        moving: el.getAnimations({ subtree: true }).some((one) => one.playState === 'running'),
      };
    });
    record(
      `an indeterminate ${what} is core's and holds still under reduced motion`,
      seen.value === null && !seen.moving,
      `saw ${JSON.stringify(seen)}; the element carries no value and nothing on it runs`,
    );
  }
  await motion.close();
}

/* ------------------------------------------- the tour actually cuts its hole */

/* The tour's spotlight is `clip-path` arithmetic on a measured rectangle, and
 * jsdom measures nothing: every element is 0×0 there, so the component takes
 * the branch where there is no box to cut and the unit tests say nothing about
 * the highlight.
 *
 * `clip-path` takes a single shape and has no combinator, so a value such as
 * `clip-path: xywh(…) exclude xywh(…)` is dropped by the browser, leaving the
 * scrim with no hole, while the unit suite still passes.
 *
 * Asserted as "the scrim is not painted over the target, and is painted away
 * from it", which is what a reader sees, rather than as the text of a
 * clip-path. */
{
  await open('feedback-tour--a-guided-sequence', '#storybook-root button');
  await page.getByRole('button', { name: 'Start the tour' }).click();
  await page.waitForTimeout(400);
  const lit = await page.evaluate(() => {
    const scrim = document.querySelector<HTMLElement>('[data-pr-tour="scrim"]')!;
    const target = [...document.querySelectorAll<HTMLElement>('button')]
      .find((one) => one.textContent === 'Projects');
    if (!scrim || !target) return null;
    const box = target.getBoundingClientRect();
    return {
      overTarget: document
        .elementsFromPoint(box.left + box.width / 2, box.top + box.height / 2)
        .includes(scrim),
      awayFromTarget: document
        .elementsFromPoint(box.left + box.width / 2, box.top + 260)
        .includes(scrim),
    };
  });
  record(
    'the tour cuts the step\'s target out of its scrim',
    lit !== null && !lit.overTarget && lit.awayFromTarget,
    `the scrim is ${lit?.overTarget ? '' : 'not '}painted over the target and `
    + `${lit?.awayFromTarget ? 'is' : 'is not'} painted away from it. A tour whose spotlight `
    + 'is an invalid clip-path is a scrim over everything, and every unit test still passes',
  );
}

/* ------------------------------ a selected swatch still shows its own colour
 *
 * A swatch has no label to weight, so its selection is a ring in `--pr-primary` (build.js
 * swatchAt). A product whose brand colour is also one of its variant colours would get a
 * swatch that runs into its own ring, so the ring stands clear of the colour, with the
 * frame showing between them. */
{
  await open('commerce-variant-selector--swatches-that-fight-their-pad', '#storybook-root label');
  const worst = await page.evaluate(() => {
    const card = document.querySelector<HTMLElement>('#storybook-root label')!;
    if (!card || !card.hasAttribute('data-selected')) return null;
    const colour = card.querySelector<HTMLElement>('span[aria-hidden]')!;
    if (!colour) return null;
    const box = colour.getBoundingClientRect();
    const ring = getComputedStyle(card, '::after');
    return {
      /* How far out the ring starts, less its own line. */
      gap: ring.content !== 'none' && -Number.parseFloat(ring.top) - Number.parseFloat(ring.borderTopWidth) >= 1,
      sameAsPad: getComputedStyle(colour).backgroundColor === ring.borderTopColor,
      size: Math.round(box.width),
      /* Still as wide as it is high: being chosen takes nothing from the swatch. */
      round: Math.abs(box.width - box.height) < 1.5,
    };
  });
  record(
    'a selected swatch keeps its shape, with a gap between its colour and the ring that selects it',
    worst !== null && worst.size > 16 && worst.gap && worst.round,
    `the swatch is ${worst?.size}px and ${worst?.round ? 'square' : 'not square'}, its colour `
    + `${worst?.sameAsPad ? 'matches' : 'differs from'} its ring, and there `
    + `${worst?.gap ? 'is' : 'is no'} gap between them. A swatch whose colour is the palette `
    + 'primary is otherwise selected by being painted the colour it already was',
  );
}

/* ------------------------------------------- a pressed toggle looks pressed
 *
 * `prismata.css` carries `:is(button[aria-pressed=true], …)` with its reading pad
 * under `--pr-selected-tint` (a background image over the Haze) and the label at weight 800, in
 * `@layer prismata.component`. An unlayered module class in this package
 * outranks that layer without a specificity contest, so a module rule can hide
 * it completely: the pad stays at the neutral Haze fill and the weight at 700
 * while `aria-pressed` is true.
 *
 * So this compares the two states rather than checking that a token is spelled
 * somewhere. */
{
  const toggle = async (id: string) => {
    await open(id, '#storybook-root button');
    return page.evaluate(() => {
      const control = document.querySelector<HTMLElement>('#storybook-root button')!;
      if (!control) return null;
      return {
        pressed: control.getAttribute('aria-pressed'),
        pad: `${getComputedStyle(control, '::before').backgroundColor} ${getComputedStyle(control, '::before').backgroundImage}`,
        weight: Number.parseInt(getComputedStyle(control).fontWeight, 10),
      };
    });
  };
  const off = await toggle('commerce-wishlist-button--default');
  const on = await toggle('commerce-wishlist-button--saved');
  record(
    'a pressed toggle carries Prismata\'s selected recipe, pad and weight',
    off !== null && on !== null
      && off.pressed === 'false' && on.pressed === 'true'
      && on.pad !== off.pad && on.weight > off.weight,
    `off is ${off?.pad} at weight ${off?.weight}, on is ${on?.pad} at weight ${on?.weight}. `
    + 'Prismata styles the element and this package styles a class, so the library\'s own '
    + 'rule wins the layer contest and a consumer sees whichever one this package wrote',
  );
}

/* ------------------------------------------------------- a discount is a pill
 *
 * "Pill" is the catalogue's geometry for it. A pill is a radius at least half
 * the element's height, which is the only definition that survives the element
 * changing size. `--pr-action-radius` is large enough for every size the badge
 * comes in, but checking that the token is applied only checks a spelling; what
 * a reader sees is whether the ends are round. */
{
  await open('commerce-discount-badge--default', '#storybook-root span');
  const pill = await page.evaluate(() => {
    const badge = document.querySelector<HTMLElement>('#storybook-root span')!;
    if (!badge) return null;
    const box = badge.getBoundingClientRect();
    return {
      radius: Number.parseFloat(getComputedStyle(badge).borderTopLeftRadius),
      half: box.height / 2,
      height: box.height,
    };
  });
  record(
    'a discount badge is a pill, whatever its height',
    pill !== null && pill.height > 0 && pill.radius >= pill.half,
    `its radius is ${pill?.radius}px against a half-height of ${pill?.half}px. A pill is a `
    + 'radius at least half the height, which is the only definition that survives the '
    + 'element changing size',
  );
}

/* ------------------------------------------- selection is not a focus ring
 *
 * A gallery thumbnail has no label to weight, so Prismata's other half of the
 * selection rule applies: the reading pad is tinted in `--pr-primary` with the
 * feather off, exactly as core paints a selected control. The check is that the
 * selected thumbnail differs from an unselected one and that the difference is
 * not an outline. A 2px primary outline is how Prismata paints focus, so a
 * selection drawn that way looks focused, and keeps looking focused after focus
 * has left the strip. */
{
  await open('media-gallery--a-set', '[role="option"]');
  const marks = await page.evaluate(() => {
    const [selected, other] = document.querySelectorAll<HTMLElement>('[role="option"]');
    if (!selected || !other) return null;
    /* The tint is laid over the pad as an inset shadow, as core lays it. */
    const pad = (el: Element): string => { const s = getComputedStyle(el, '::before'); return s.backgroundColor + s.boxShadow; };
    const ring = (el: Element): string => getComputedStyle(el).outlineStyle;
    return {
      differs: pad(selected) !== pad(other),
      ringed: ring(selected) !== 'none',
      sameWidth: Math.round(selected.getBoundingClientRect().width)
        === Math.round(other.getBoundingClientRect().width),
    };
  });
  record(
    'a selected thumbnail is tinted, not outlined',
    marks !== null && marks.differs && !marks.ringed && marks.sameWidth,
    `the selected thumbnail's pad ${marks?.differs ? 'differs' : 'matches'}, it is `
    + `${marks?.ringed ? '' : 'not '}outlined, and selecting it `
    + `${marks?.sameWidth ? 'moves nothing' : 'resizes the thumbnail'}. An outline is what focus `
    + 'is drawn with; two states drawn alike are one state',
  );
}

/* ---------------------------------------------- a lightbox has a picture in it
 *
 * Two claims, checked together: the item is laid out at a real size, and a
 * zoomed item is reachable from a scroll position of zero.
 *
 * The first: `max-inline-size: 100%` on the picture, resolved against an item
 * that is itself sized by the picture, is a cyclic percentage and resolves
 * against zero. The item measures 0x0 and the viewer shows nothing in every
 * browser. jsdom measures nothing, so no unit test can see it.
 *
 * The second is about panning. A scroll container scrolls forward from its
 * content origin and a scroll position cannot go negative, so an enlargement
 * that grows in both directions from the centre puts half of itself where
 * nothing can reach it. A transform does that, and so does a centring rule.
 * Both halves are measured at scrollLeft/scrollTop zero, which is where a reader
 * starts. */
{
  await open('media-lightbox--from-a-thumbnail', '#storybook-root button');
  await page.locator('#storybook-root button').first().click();
  await page.waitForSelector('[role="dialog"]');
  await page.waitForTimeout(400);

  const measure = () => page.evaluate(() => {
    const picture = document.querySelector<HTMLElement>('[role="dialog"] img')!;
    if (!picture) return null;
    const frame = picture.closest<HTMLElement>('div')?.parentElement;
    if (!frame) return null;
    const p = picture.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    return {
      picture: [Math.round(p.width), Math.round(p.height)],
      fromOrigin: [Math.round(p.left - f.left), Math.round(p.top - f.top)],
      pannable: [frame.scrollWidth - frame.clientWidth, frame.scrollHeight - frame.clientHeight],
      scrolled: [frame.scrollLeft, frame.scrollTop],
    };
  });

  const fit = await measure();
  record(
    'a lightbox lays its picture out at a real size',
    fit !== null && fit.picture[0]! > 200 && fit.picture[1]! > 200,
    `the picture measures ${fit?.picture?.join('x')}. A percentage limit against a `
    + 'container the picture itself sizes is a cyclic percentage, and resolves to zero',
  );

  /* A tall picture must be fitted to the window, not the window's row to the picture:
     until 24 December 2026 it pushed the caption off the foot of the screen. */
  const foot = await page.evaluate(() => {
    const caption = [...document.querySelectorAll<HTMLElement>('[role="dialog"] p')].at(-1);
    return caption ? Math.round(innerHeight - caption.getBoundingClientRect().bottom) : null;
  });
  record('a lightbox keeps its caption in the window', foot !== null && foot >= 0, `the caption ends ${foot}px from the foot of the window`);

  const zoomIn = page.getByRole('button', { name: 'Zoom in' });
  await zoomIn.click();
  await zoomIn.click();
  await zoomIn.click();
  await page.waitForTimeout(600);
  const zoomed = await measure();
  record(
    'a zoomed lightbox item can be panned to from where the reader starts',
    zoomed !== null
      && zoomed.pannable[0]! > 100 && zoomed.pannable[1]! > 100
      && zoomed.scrolled[0] === 0 && zoomed.scrolled[1] === 0
      && zoomed.fromOrigin[0]! >= 0 && zoomed.fromOrigin[1]! >= 0,
    `at zoom there is ${zoomed?.pannable?.join('x')} to scroll and the picture starts `
    + `${zoomed?.fromOrigin?.join(',')} from the frame's origin. A negative offset is a `
    + 'region no scrollbar, no arrow key and no screen reader can reach',
  );
}

/* ------------------------------------------------------ a code that can be scanned
 *
 * Core draws every `svg` in a page as a 20px line icon in the text colour. A QR code left
 * to that is a small dark square, in the palette's ink, and no camera reads it. It has to
 * be the size it was asked for, with black filled modules, no stroke, on white. */
{
  await open('utility-marks-and-lists--code', '[role="img"] svg');
  const code = await page.evaluate(() => {
    const svg = document.querySelector<SVGSVGElement>('[role="img"] svg')!;
    const [ground, modules] = [...svg.querySelectorAll('path')].map((path) => getComputedStyle(path));
    return { asked: Number(svg.getAttribute('width')), drawn: Math.round(svg.getBoundingClientRect().width), ground: ground?.fill, modules: modules?.fill, stroke: modules?.stroke };
  });
  record(
    'a QR code is drawn so that a camera can read it',
    code.drawn === code.asked && code.ground === 'rgb(255, 255, 255)' && code.modules === 'rgb(0, 0, 0)' && code.stroke === 'none',
    `drawn at ${code.drawn} of ${code.asked}px, modules ${code.modules} with stroke ${code.stroke} on ${code.ground}`,
  );
}

/* ------------------------------------------ what only a browser can be asked
 *
 * Four claims the commerce slice makes in its own headers. Each is a geometry
 * or cascade question that jsdom answers `0` to, so none can be asked in a unit
 * test. All four held when first measured; the gate keeps them holding.
 */
{
  await open('commerce-compare-table--default', '#storybook-root table');
  /* Sticky positions against the nearest scrolling ancestor, so this is a
     question about the whole chain. A stray `overflow` on the table, or a
     scroll wrapper that stops being the scroller, unpins both heads with no
     other sign. The story is wider than it is tall by design, so the gate
     clamps the scroller instead of relying on the runner's window size. */
  const pinned = await page.evaluate(() => {
    const table = document.querySelector<HTMLElement>('#storybook-root table')!;
    const scroller = table.parentElement!;
    scroller.style.maxBlockSize = '180px';
    scroller.style.maxInlineSize = '380px';
    const head = table.querySelector<HTMLElement>('thead th:nth-child(2)')!;
    const rowHead = table.querySelector<HTMLElement>('tbody th[scope="row"]')!;
    if (!head || !rowHead) return null;
    const before = { top: head.getBoundingClientRect().top, left: rowHead.getBoundingClientRect().left };
    scroller.scrollTop = 120;
    scroller.scrollLeft = 160;
    const after = { top: head.getBoundingClientRect().top, left: rowHead.getBoundingClientRect().left };
    return {
      travelled: scroller.scrollTop > 0 && scroller.scrollLeft > 0,
      headHeld: Math.abs(before.top - after.top) < 2,
      rowHeld: Math.abs(before.left - after.left) < 2,
      /* A transparent sticky head lets the rows slide through it, which is
         worse than no head at all. */
      headOpaque: !getComputedStyle(head, '::before').backgroundColor.startsWith('rgba(0, 0, 0, 0'),
      stacked: Number(getComputedStyle(head).zIndex) > Number(getComputedStyle(rowHead).zIndex),
    };
  });
  record(
    'a compare table keeps both its heads while it is scrolled',
    pinned !== null && pinned.travelled && pinned.headHeld && pinned.rowHeld
      && pinned.headOpaque && pinned.stacked,
    `scrolled both ways, the column head held ${pinned?.headHeld} and the row head `
    + `${pinned?.rowHeld}. Sticky is resolved against the nearest scrolling ancestor, so `
    + 'a wrapper that stops scrolling unpins the heads without changing a line of this rule',
  );

  /* Bold values and a mark at the row's end (build.js compareCell), and neither where the
     products agree. Weight and shape, so the difference never rests on a colour. */
  const marked = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#storybook-root tbody tr')].map((row) => {
    const cells = [...row.querySelectorAll<HTMLElement>('td')];
    const inside = cells.flatMap((cell) => [cell, ...cell.querySelectorAll<HTMLElement>('*')]);
    return {
      differs: new Set(cells.map((cell) => cell.innerText.trim())).size > 1,
      bold: inside.some((one) => Number(getComputedStyle(one).fontWeight) >= 800),
      mark: inside.some((one) => getComputedStyle(one, '::after').width === '8px'),
    };
  }));
  record(
    'a compare table marks the rows whose values differ, and only those',
    new Set(marked.map((row) => row.differs)).size === 2 && marked.every((row) => row.bold === row.differs && row.mark === row.differs),
    JSON.stringify(marked),
  );
}

{
  await open('commerce-recently-viewed--default', '#storybook-root ul');
  /* The claim this component's header leads with. A horizontal strip that has
     not been given an axis hands its overflow to the document, and the whole
     page scrolls sideways. */
  const strip = await page.evaluate(() => {
    const FOCUSABLE = 'a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])';
    const el = document.querySelector<HTMLElement>('#storybook-root [data-pr-scroll-axis="x"]')!;
    const doc = document.scrollingElement!;
    if (!el) return null;
    /* Narrower than its cards, as on a phone. */
    document.querySelector<HTMLElement>('#storybook-root')!.style.maxInlineSize = '380px';
    return {
      pageHeld: doc.scrollWidth <= doc.clientWidth + 1,
      stripScrolls: el.scrollWidth > el.clientWidth + 1,
      /* The tab stop is conditional by design: five links are already five
         stops, and a sixth in front of them that announces nothing adds
         nothing. So the strip only has to be focusable one way or the other. */
      reachable: el.querySelector(FOCUSABLE) !== null || el.getAttribute('tabindex') === '0',
    };
  });
  record(
    'a recently-viewed strip scrolls itself and not the page',
    strip !== null && strip.pageHeld && strip.stripScrolls && strip.reachable,
    `the page scrolls sideways: ${!strip?.pageHeld}; the strip scrolls: ${strip?.stripScrolls}. `
    + 'An overflow nobody claimed becomes the document’s, and a document that scrolls '
    + 'sideways moves every fixed thing on it',
  );
}

{
  await open('commerce-checkout-steps--default', '#storybook-root ol');
  /* Resin never contains Resin. In the pill shape the marker stops being a
     floating disc and becomes the leading glyph, so the pill is the only
     material in the step. The override has to reach every layer the material
     mixin set, and a mixin that painted a pseudo-element instead of the element
     would not be affected by `background: none`. */
  const pill = await page.evaluate(() => {
    const ol = document.querySelector<HTMLElement>('#storybook-root ol')!;
    const byClass = (re: RegExp) => [...ol.querySelectorAll<HTMLElement>('*')].find((e) => re.test(String(e.className)));
    const control = byClass(/control/);
    const marker = byClass(/marker/);
    if (!control || !marker) return null;
    const flat = (el: Element) => {
      const own = getComputedStyle(el);
      const pad = getComputedStyle(el, '::before');
      return own.backgroundColor === 'rgba(0, 0, 0, 0)' && own.boxShadow === 'none'
        && own.backdropFilter === 'none' && pad.content === 'none';
    };
    const box = marker.getBoundingClientRect();
    return {
      shape: ol.dataset.shape,
      markerFlat: flat(marker),
      /* A glyph is as wide as its character; a disc is a 44px target. */
      markerIsGlyph: box.width < 30,
      controlFilled: getComputedStyle(control, '::before').content !== 'none',
    };
  });
  record(
    'a pill step carries one material, not a disc inside a pill',
    pill !== null && pill.shape === 'pill' && pill.markerFlat && pill.markerIsGlyph
      && pill.controlFilled,
    `the marker is flat: ${pill?.markerFlat}, and a glyph rather than a disc: `
    + `${pill?.markerIsGlyph}. Resin never contains Resin, and an override that misses `
    + 'one layer of a material leaves the rest of it floating in the pill',
  );
}

/* ------------------------------------------------------ screens: the chrome
 *
 * Two claims from slice O that jsdom cannot answer. The unit tests for both
 * assert only what jsdom can answer (a declared state, a region's role), so
 * that neither becomes a test that cannot fail.
 */
{
  await open('screens-pageheader--condensed', '#storybook-root header');
  /* "Condensing is the header taking less room, never taking things away." In
     jsdom the description is in the document whether or not the rule that
     hides it applies, because there is no stylesheet, so `toBeInTheDocument`
     on it would pass with condensing broken. Here the stylesheet applies. */
  const condensed = await page.evaluate(() => {
    const header = document.querySelector<HTMLElement>('#storybook-root header')!;
    const description = [...header.querySelectorAll<HTMLElement>('p')]
      .find((one) => one.textContent?.startsWith('Everything booked'));
    const heading = header.querySelector<HTMLElement>('h1')!;
    const action = header.querySelector<HTMLElement>('button')!;
    if (!description || !heading || !action) return null;
    const box = (el: Element): DOMRect => el.getBoundingClientRect();
    return {
      state: header.dataset.prState,
      descriptionHidden: getComputedStyle(description).display === 'none'
        || box(description).height === 0,
      /* The more important half: what should stay is still shown. */
      headingShown: box(heading).height > 0,
      actionShown: box(action).height > 0,
    };
  });
  record(
    'a condensed page header sheds its description and keeps its actions',
    condensed !== null && condensed.state === 'condensed' && condensed.descriptionHidden
      && condensed.headingShown && condensed.actionShown,
    `condensed=${condensed?.state}, the description is hidden: `
    + `${condensed?.descriptionHidden}, the action is shown: ${condensed?.actionShown}. `
    + 'A header that drops its actions when the reader scrolls takes the controls away at '
    + 'the moment they went looking for them',
  );
}

{
  await open('screens-statusbar--error', '#storybook-root [role="alert"]');
  /* "Full-bleed; text stays crisp." Stone is a feathered backing, and core
     paints it on an isolated `::before` at `z-index: -1` because a feather
     applied to the element would feather the label with it. This checks that
     the backing is soft and the text on it is not, which no assertion about
     class names can do. */
  const stone = await page.evaluate(() => {
    const bar = document.querySelector<HTMLElement>('#storybook-root .pr-stone')!;
    if (!bar) return null;
    const backing = getComputedStyle(bar, '::before');
    const said = bar.querySelector<HTMLElement>('[role="alert"]')!;
    return {
      backingPaints: backing.content !== 'none'
        && backing.backgroundColor !== 'rgba(0, 0, 0, 0)',
      backingFeathered: backing.filter !== 'none' && backing.filter !== '',
      /* Neither the bar nor the text it holds may carry the feather itself. */
      barCrisp: getComputedStyle(bar).filter === 'none',
      textCrisp: said !== null && getComputedStyle(said).filter === 'none',
      escalated: said?.textContent !== '',
    };
  });
  record(
    'a status bar feathers its backing and not its words',
    stone !== null && stone.backingPaints && stone.backingFeathered
      && stone.barCrisp && stone.textCrisp && stone.escalated,
    `the backing paints ${stone?.backingPaints} and is feathered ${stone?.backingFeathered}, `
    + `while the bar is crisp ${stone?.barCrisp} and its text ${stone?.textCrisp}. A feather `
    + 'on the element is a feather on the label, which is the failure the isolated paint '
    + 'layer exists to avoid',
  );
}

/* ------------------------------------------------- a command bar that narrows
 *
 * "Overflow to a menu." In a unit test every element is zero wide, so the
 * measuring row concludes that everything fits and the affordance is never
 * rendered. The overflow cannot be observed there, so the unit test asserts
 * reachability and this one asserts the overflow.
 *
 * Both halves must hold at once: something has to fall out of the row, and
 * nothing may fall off the page. A row that clipped would satisfy the first and
 * delete functionality at narrow widths.
 */
{
  await open('screens-commandbar--overflowing', '#storybook-root [role="toolbar"]');
  const COMMANDS = 7; /* what the story is given */
  const narrowed = await page.evaluate(() => {
    const toolbar = document.querySelector<HTMLElement>('#storybook-root [role="toolbar"]')!;
    const bar = toolbar.getBoundingClientRect();
    const buttons = [...toolbar.querySelectorAll<HTMLElement>('button')];
    const affordance = buttons.find((one) => /\d+ more$/i.test(one.textContent ?? ''));
    const commands = buttons.filter((one) => one !== affordance);
    return {
      shown: commands.length,
      hidden: Number(/(\d+) more/i.exec(affordance?.textContent ?? '')?.[1] ?? NaN),
      /* Nothing may sit outside the bar it belongs to: a row that clips instead
         of overflowing deletes functionality at narrow widths. */
      allWithin: commands.every((one) => {
        const box = one.getBoundingClientRect();
        return box.left >= bar.left - 1 && box.right <= bar.right + 1;
      }),
      /* An item that overflows leaves the toolbar's roving tab index with it,
         so the trigger that reaches it has to be inside the toolbar. */
      inToolbar: affordance !== undefined && toolbar.contains(affordance),
      /* The row must also be as wide as the bar. A measuring row that is a
         non-growing flex item measures its own content and concludes nothing
         fits (a row 102px wide inside a 558px bar), which looks like an
         over-eager overflow rule. */
      rowFillsBar: toolbar.firstElementChild!.clientWidth > bar.width * 0.9,
    };
  });
  record(
    'a narrowed command bar overflows exactly what does not fit, and keeps the count',
    narrowed !== null && narrowed.shown > 0 && narrowed.hidden > 0
      && narrowed.shown + narrowed.hidden === COMMANDS
      && narrowed.allWithin && narrowed.inToolbar && narrowed.rowFillsBar,
    `${narrowed?.shown} shown plus ${narrowed?.hidden} counted as hidden, against `
    + `${COMMANDS} given; all inside the bar: ${narrowed?.allWithin}; the row fills the `
    + `bar: ${narrowed?.rowFillsBar}. Every command is either in the row or counted by `
    + 'the affordance, and a command that is neither has been deleted at this width',
  );
}

/* ------------------------------------------ what the pointer does (HP-1)
 *
 * The baseline draws a hover for every part that is pressed or chosen. The board stories
 * hold one by asking for it, so they pass with nothing wired to a pointer, which is how a
 * text field, a slider and a chip went without one. Here a real pointer goes over each.
 */
{
  const board = 'inputs-every-state-as-the-board--';
  const PARTS: [string, string, string, string][] = [
    /* what, story, where the pointer goes, the part that bends (inside it, or itself) */
    ['a text field', `${board}text-fields`, '.pr-field-shell:has(input[type=text]:enabled)', ''],
    ['a text area', `${board}text-fields`, '.pr-field-shell:has(textarea:enabled)', ''],
    ['a select', `${board}selects`, '.pr-field-shell:has(> button[aria-haspopup=listbox]:enabled)', ''],
    ['a native select', `${board}selects`, '.pr-field-shell:has(> select:enabled)', ''],
    ['a combobox', `${board}selects`, '.pr-field-shell:has(input[role=combobox]:enabled)', ''],
    ['a multi select', `${board}selects`, '.pr-field-shell:has(> [class*="_row_"] button:enabled)', ''],
    ['a checkbox', `${board}choices`, 'label:has(input[type=checkbox]:enabled:not([role=switch]))', '.pr-choice'],
    ['a radio', `${board}choices`, 'label:has(.pr-choice.radio):not([data-disabled])', '.pr-choice'],
    ['a switch', `${board}choices`, 'label:has(input[role=switch]:enabled)', '.pr-choice'],
    ['a segment', `${board}choices`, '[data-segments] > label:not([data-selected], [data-disabled])', '::after'],
    ['a star', `${board}choices`, '[class*="_symbols_"] > label:not([data-disabled])', '::before'],
    ['a swatch', `${board}choices`, '.pr-swatch[role=option]:not([data-selected])', ''],
    ['a slider', `${board}sliders-and-dials`, '[class*="_thumb_"].pr-resin.flat', ''],
    ['a colour area', `${board}sliders-and-dials`, '[class*="_area_"] .pr-resin', ''],
    ['a knob', `${board}sliders-and-dials`, '[class*="_dial_"]:has([class*="_body_"])', '[class*="_body_"]'],
    ['a month', `${board}pickers`, '[class*="_cells_"] label:not([data-selected], [data-disabled])', '::before'],
    ['a drop zone', `${board}files-and-forms`, '[class*="_zone_"]:not([data-disabled])', ''],
    ['a transfer row', `${board}selects`, '[role=option][class*="_item_"]:not([data-disabled])', '::before'],
    ['a chip', 'inputs-choice-and-range--choices', '.pr-tag[aria-pressed=false]:enabled, .pr-tag:has(> [aria-pressed=false]:enabled)', ''],
    ['a finished checkout step', 'commerce-checkout-steps--with-a-step-to-go-back-to', 'button[class*="_control_"]', '::before'],
    ['a rail entry', 'navigation-the-board--every-state', '[class*="_rail_"]:not([data-narrow], [data-collapsed]) a:not([aria-current])', '::after'],
    ['a contents entry', 'navigation-the-board--every-state', '[class*="_entry_"]:not([aria-current])', ''],
    ['a bottom destination', 'navigation-the-board--every-state', '[class*="_slot_"] a:not([aria-current])', '::before'],
    ['a drag handle', 'utility-the-board--every-state', '.pr-drag-handle:not([aria-disabled=true])', '::before'],
    ['a quantity button', 'commerce-the-board--every-state', 'button[slot=increment]:enabled', ''],
  ];
  const look = (where: string, part: string) => page.locator(where).first().evaluate((node, within) => {
    const pseudo = within.startsWith('::');
    const style = getComputedStyle(pseudo || within === '' ? node : node.querySelector(within)!, pseudo ? within : undefined);
    return `${style.backgroundImage} ${style.boxShadow}`;
  }, part);
  const still: string[] = [];
  let at = '';
  for (const [what, story, where, part] of PARTS) {
    if (story !== at) { await open(story, where); at = story; }
    await page.mouse.move(1, 1);
    await page.locator(where).first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(60);
    const rest = await look(where, part);
    const box = (await page.locator(where).first().boundingBox())!;
    await page.mouse.move(box.x + Math.min(box.width / 2, 40), box.y + Math.min(box.height / 2, 60), { steps: 2 });
    const bent = await page.waitForFunction(([selector, within, before]) => {
      const node = document.querySelector(selector!)!, pseudo = within!.startsWith('::');
      const style = getComputedStyle(pseudo || within === '' ? node : node.querySelector(within!)!, pseudo ? within! : undefined);
      return `${style.backgroundImage} ${style.boxShadow}` !== before;
    }, [where, part, rest] as const, { timeout: 1500 }).then(() => true, () => false);
    if (!bent) still.push(what);
  }
  record('every part that is pressed or chosen bends under a pointer', still.length === 0, `nothing changes on ${still.join(', ')}`);

  /* The ring and the convex face are shadows of one shell, and typing keeps the ring. */
  await open(`${board}text-fields`, '.pr-field-shell input[type=text]');
  const shell = page.locator('.pr-field-shell:has(input[type=text]:enabled)').first();
  await shell.locator('input').focus();
  await shell.hover();
  await page.waitForTimeout(200);
  const typing = await shell.getAttribute('data-prismata-state');
  record('a field with focus keeps its ring under the pointer', typing === null, `the shell says ${typing}`);
}

/* ------------------------------------------ a fill follows the frame it is in
 *
 * The board draws every fill at its frame's radius less the distance between them, so the
 * two curves share a centre. Core's reading fill takes the frame's own radius, which is
 * rounder than that, so each part that wears it says the board's.
 */
{
  const curves = async (story: string, frame: string, layer: '::after') => {
    await open(story, frame);
    await page.waitForTimeout(600);
    return page.evaluate(([selector, pseudo]) => {
      const element = document.querySelector<HTMLElement>(selector!)!;
      const outer = getComputedStyle(element), inner = getComputedStyle(element, pseudo);
      return { outer: parseFloat(outer.borderTopLeftRadius), inset: parseFloat(inner.top) + parseFloat(outer.borderTopWidth), inner: parseFloat(inner.borderTopLeftRadius), shadow: inner.boxShadow };
    }, [frame, layer] as const);
  };
  for (const [what, story, frame] of [
    ['an alert', 'feedback-alert--danger', '.pr-frost.reading'],
    ['a notification', 'feedback-notification--with-actions', '.pr-frost.reading'],
    ['a popover', 'overlays-board--every-state', '[data-placement].reading'],
  ] as const) {
    const seen = await curves(story, frame, '::after');
    record(`${what}'s fill curves with its frame and stands raised in it`, Math.abs(seen.inner - (seen.outer - 16)) < 2.5 && seen.shadow !== 'none', JSON.stringify(seen));
  }

  /* A field's chips stand on the Resin and its well is what is left (build.js fieldCell). */
  await open('inputs-every-state-as-the-board--text-fields', '#storybook-root input');
  const chips = await page.evaluate(() => {
    const chip = [...document.querySelectorAll<HTMLElement>('.pr-field-shell *')].find((one) => one.childElementCount === 0 && one.textContent === 'Web')!;
    const shell = chip.closest('.pr-field-shell')!, entry = shell.querySelector('input')!;
    return { after: entry.getBoundingClientRect().left - chip.getBoundingClientRect().right, fill: getComputedStyle(shell, '::before').display, dipped: getComputedStyle(entry).boxShadow !== 'none' };
  });
  record('a tags field keeps its chips out of the well', chips.after > 16 && chips.fill === 'none' && chips.dipped, JSON.stringify(chips));
}

/* ------------------------------------------ the switch is Prismata's switch
 *
 * The baseline draws the switch (build.js switchCell) as the choice box at the
 * track's size and the pill radius, with the well 3px inside and the tint when
 * on, and a thumb that is the track's height less 8, 4px in from the edge. Core
 * publishes the box as `.pr-choice`, and React Aria keeps its input visually
 * hidden, so the library wears that class on its own track. A native switch
 * (`input[type=checkbox][role=switch]`, 2.2.0) still draws core's older
 * primary-soft track with a 22px thumb, and where it disagrees with the
 * baseline the baseline wins (c1y4), so the track is held to a `.pr-choice` at
 * the track's size and the pill radius, planted beside it in both states, and
 * the thumb to the baseline's measures.
 */
{
  await open('inputs-choice-and-range--choices', '#storybook-root [class*="track"]');
  const compare = () => page.evaluate(() => {
    const track = document.querySelector<HTMLElement>('#storybook-root [class*="track"]')!;
    const on = track.closest<HTMLElement>('[data-selected]') !== null;
    const own = getComputedStyle(track);
    const planted = document.createElement('span');
    planted.className = 'pr-choice';
    planted.setAttribute('aria-checked', String(on));
    planted.style.width = own.width;
    planted.style.height = own.height;
    planted.style.setProperty('--pr-choice-box-radius', `${parseFloat(own.height) / 2}px`);
    track.parentElement!.append(planted);
    const thumb = track.querySelector<HTMLElement>('[class*="thumb"]')!;
    const differs = [];
    for (const k of ['backgroundColor', 'backgroundImage', 'borderTopColor', 'borderTopWidth', 'boxShadow', 'backdropFilter', 'borderTopLeftRadius']) {
      if (getComputedStyle(track)[k as 'color'] !== getComputedStyle(planted)[k as 'color']) differs.push(`track ${k}`);
    }
    for (const k of ['::before']) {
      for (const j of ['backgroundColor', 'boxShadow', 'borderTopLeftRadius']) {
        if (getComputedStyle(track, k)[j as 'color'] !== getComputedStyle(planted, k)[j as 'color']) differs.push(`track well ${j}`);
      }
    }
    const t = getComputedStyle(thumb), height = parseFloat(own.height);
    if (parseFloat(t.width) !== height - 8 || parseFloat(t.height) !== height - 8) differs.push(`thumb size ${t.width} (baseline ${height - 8}px)`);
    /* Where it is drawn, from the track's outer edge. The stylesheet's own inset starts
       inside the rim, and read 4px while the thumb stood 5 in and off centre. */
    const box = track.getBoundingClientRect(), dot = thumb.getBoundingClientRect();
    const gaps = [dot.top - box.top, box.bottom - dot.bottom, on ? box.right - dot.right : dot.left - box.left];
    if (gaps.some((gap) => Math.abs(gap - 4) > 0.1)) differs.push(`thumb ${gaps.map((gap) => gap.toFixed(1)).join(', ')} from the track's edges (baseline 4px)`);
    planted.remove();
    return { on, differs };
  });
  const first = await compare();
  /* The movement is the thumb's: the board keeps the track and the label still. */
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const watching = page.evaluate(async () => {
    const track = document.querySelector<HTMLElement>('#storybook-root [class*="track"]')!;
    const label = track.closest('label')!, words = track.nextElementSibling!, thumb = track.firstElementChild!;
    const size = (one: Element): string => { const box = one.getBoundingClientRect(); return `${box.width.toFixed(1)}×${box.height.toFixed(1)}`; };
    const still = new Set<string>(), shapes = new Set<string>();
    for (const start = performance.now(); performance.now() - start < 1800;) {
      await new Promise(requestAnimationFrame);
      still.add([label, track, words].map(size).join(' '));
      shapes.add(size(thumb));
    }
    return { still: [...still], shapes: shapes.size };
  });
  await page.locator('#storybook-root [class*="track"]').first().click();
  const moving = await watching;
  record('a switch moves its thumb, and its track and label stay still', moving.still.length === 1 && moving.shapes > 4, JSON.stringify(moving).slice(0, 300));
  /* Off the switch, which bends under a pointer. */
  await page.mouse.move(1, 1);
  await page.waitForTimeout(400);
  const second = await compare();
  for (const seen of [first, second]) {
    record(
      `the switch ${seen.on ? 'on' : 'off'} is the baseline's switch ${seen.on ? 'on' : 'off'}`,
      seen.differs.length === 0,
      `differs on ${seen.differs.join(', ')}. The track wears core's choice box and the thumb is the baseline's; a restatement that drifts is a second design`,
    );
  }
  record('both states of the switch were measured', first.on !== second.on, 'the click did not change the switch, so only one state was compared');
}

/* ---------------------------------------------- a field is Prismata's field
 *
 * Meridian ruled on 28 September 2026 (D-24) that this library adopts Prismata's
 * `.pr-field-shell` as written: the rim, the 20px radius, the 8px inset, the
 * sheen, and the 44px floor for the control inside, which makes a single-line
 * field 62px tall. So a Prismata field shell around a native input is planted
 * beside every field shell in the input stories, and the two must agree on the
 * material and, for a field of one line, on the height. A shell that forgets
 * the class, or a local rule that restates a different value, shows up here as
 * a difference.
 */
{
  const FIELD_STORIES = [
    'inputs-text-and-choice--text-family',
    'inputs-text-and-choice--choice-family',
    'inputs-temporal-colour-and-files--temporal',
    'inputs-temporal-colour-and-files--colour',
    'inputs-composite--filtering',
    'inputs-composite--tokens',
  ];
  for (const id of FIELD_STORIES) {
    await open(id, '#storybook-root [class*="_field_"]');
    const seen = await page.evaluate(() => {
      /* A shell is a field's `.pr-field-shell`, or the element a component names
         a shell or a well, except a well that sits inside a shell (a chip well). */
      const shells = [...new Set(document.querySelectorAll<HTMLElement>('#storybook-root [class*="_shell_"], #storybook-root [class*="_well_"], #storybook-root .pr-field-shell'))]
        .filter((el) => !el.parentElement?.classList.contains('pr-field-shell'))
        .filter((el) => el.querySelector<HTMLElement>('input, select, textarea, button') !== null || el.tagName === 'BUTTON')
        .filter((el) => el.closest<HTMLElement>('table, [role=grid]') === null);
      const out = [];
      for (const shell of shells) {
        const planted = document.createElement('div');
        planted.className = 'pr-field-shell';
        planted.append(document.createElement('input'));
        /* Core grows the well around a glyph (50, or 52 for a calendar), keyed on
           the sprite's `<use href>`, which React's inline glyphs do not carry. */
        const GROWS = ['search', 'eye', 'eye-off', 'minus', 'plus', 'calendar'];
        const grows = [...shell.querySelectorAll<SVGElement>('svg[data-pr-glyph]')].map((g) => g.getAttribute('data-pr-glyph')!).find((n) => GROWS.includes(n));
        if (grows) {
          const mark = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          mark.setAttribute('aria-hidden', 'true');
          const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
          use.setAttribute('href', `#${grows}`);
          mark.append(use);
          planted.append(mark);
        }
        /* A pin input past four digits takes the compact rim once its full row does not fit
           (core's `pin-box` exception), so it is held to core's shell at that rim. The full
           row is 44 and two rims a box, a beside floor apart. */
        const room = shell.closest<HTMLElement>('[class*="_long_"]');
        if (room) {
          const own = getComputedStyle(room), many = room.querySelectorAll('.pr-field-shell').length;
          const full = many * (44 + 2 * parseFloat(own.getPropertyValue('--pr-field-rim'))) + (many - 1) * parseFloat(own.getPropertyValue('--pr-floor-beside'));
          if (room.clientWidth < full) planted.style.setProperty('--pr-field-rim', '4px');
        }
        shell.parentElement!.append(planted);
        const a = getComputedStyle(shell), b = getComputedStyle(planted);
        const invalid = shell.matches('[data-invalid], [data-invalid] *');
        /* A search field is a pill on the board (build.js fieldCell), so its radius is its own. */
        const pill = shell.querySelector('input[type=search]') !== null;
        const props = ['backgroundColor', 'backdropFilter', 'borderTopWidth', 'paddingTop', 'paddingLeft'];
        if (!pill) props.push('borderTopLeftRadius');
        if (!invalid) props.push('borderTopColor');
        const differs = props.filter((k) => a[k as 'color'] !== b[k as 'color']).map((k) => `${k} ${a[k as 'color']} (Prismata ${b[k as 'color']})`);
        for (const k of ['backgroundColor', 'filter', 'inset']) {
          if (getComputedStyle(shell, '::before')[k as 'color'] !== getComputedStyle(planted, '::before')[k as 'color']) differs.push(`haze ${k}`);
        }
        if (getComputedStyle(shell, '::after').backgroundImage === 'none') differs.push('no sheen');
        const multiline = shell.querySelector<HTMLElement>('textarea') !== null;
        const height = shell.getBoundingClientRect().height, prismata = planted.getBoundingClientRect().height;
        if (!multiline && Math.abs(height - prismata) > 0.5) differs.push(`height ${height} (Prismata ${prismata})`);
        planted.remove();
        const name = shell.closest<HTMLElement>('[class*="_field_"]')?.querySelector<HTMLElement>('label, [class*="_label_"]')?.textContent?.trim() ?? shell.className;
        out.push({ name, wears: shell.classList.contains('pr-field-shell'), differs });
      }
      return out;
    });
    record(`${id}: fields were found to compare`, seen.length > 0, 'no field shells in the story, so nothing was compared');
    const wrong = seen.filter((one) => !one.wears || one.differs.length > 0);
    record(
      `${id}: every field is Prismata's field shell`,
      wrong.length === 0,
      wrong.map((one) => `${one.name}: ${one.wears ? '' : 'does not wear .pr-field-shell; '}${one.differs.join(', ')}`).join(' | '),
    );
  }
}

/* A filled search field shows one clear control, its own: the browser's is not drawn. */
{
  await open('inputs-text-and-choice--text-family', '#storybook-root input[type=search]');
  const field = page.locator('#storybook-root input[type=search]').first();
  await field.fill('report');
  /* A page can't read that part's style, so it is taken away and the field compared with itself. */
  await field.evaluate((node) => { node.style.caretColor = 'transparent'; });
  /* Two pictures alike in a row: a busy machine is still settling after any fixed wait. */
  const settled = async (): Promise<Buffer> => {
    let last = await field.screenshot();
    for (let n = 0; n < 20; n += 1) {
      await page.waitForTimeout(150);
      const next = await field.screenshot();
      if (next.equals(last)) return next;
      last = next;
    }
    return last;
  };
  const drawn = await settled();
  await page.addStyleTag({ content: '::-webkit-search-cancel-button { display: none !important; }' });
  const without = await settled();
  const own = await field.evaluate((node) => node.closest('.pr-field-shell')!.querySelectorAll('button').length);
  record('a filled search field has one clear control', drawn.equals(without) && own === 1, `${drawn.equals(without) ? '' : "the browser's is drawn too, and "}the field has ${own} of its own`);
}

/* ------------------------------------------------ a strip is Prismata's dock
 *
 * Prismata's catalogue names the tab strip, the segmented control, the toolbar,
 * the command bar, the action bar, the dock and the bottom navigation as the
 * `dock` surface (D-23, 28 September 2026; the button group and the split button
 * became the `group` surface in 2.3.0 and are checked with the surfaces), and
 * `.pr-dock` is its recipe. So a `.pr-dock` is planted beside each of them and the
 * two must agree on the material: the Resin plane, its rim and shadow, and the
 * Haze fill it holds.
 *
 * The labels inside are checked too. A tab is `div[role=tab]`, a segment is a
 * radio `label` and a destination is a link. Since 2.3.0 `.pr-dock` reaches all
 * three itself (D-26), so a planted `.pr-dock button`, selected and not, is what
 * Prismata must draw them as, and this checks Prismata against itself on the
 * elements a consumer writes.
 */
{
  const DOCKS: [string, string, string, string[]?][] = [
    /* The board draws a tab strip slimmer than the dock (52px, a 40px face), so its
       material and ink are the dock's and its measures are its own. */
    ['navigation-tabs-and-breadcrumbs--tab-strip', '[role=tablist]', '[role=tab]', ['color', 'fontWeight']],
    /* The segmented control is core's `.pr-group` (the board's segmented plane, not the
       dock), so it is not compared with a planted dock; `verify:behaviour` holds its
       pill under the selected segment, in both directions. */
    ['utility-toolbar-and-transition--floating', '[role=toolbar][class*="_resin_"]', 'bare'],
    ['navigation-rails-and-bars--dock-bar', 'nav[class*="_dock_"]', 'a'],
    /* Bottom navigation lays its destinations out as icon over label, at its
       own weight and padding, so only what selection paints is compared: the
       fill (on the pill) and its ink. Until R-33 the ink was not compared, and
       the current destination's was `--pr-text` on the primary fill. */
    ['navigation-rails-and-bars--bottom-bar', 'nav[class*="_bar_"]', 'a', ['color']],
  ];
  for (const [id, selector, labels, only] of DOCKS) {
    await open(id, '#storybook-root');
    const seen = await page.evaluate(([selector, labels, only]: [string, string, string[]?]) => {
      const strips = [...document.querySelectorAll<HTMLElement>(`#storybook-root ${selector}`)];
      const out = [];
      for (const strip of strips) {
        const planted = document.createElement('div');
        planted.className = 'pr-dock';
        planted.innerHTML = '<button type="button" aria-selected="true">Planted</button><button type="button">Planted</button>';
        strip.parentElement!.append(planted);
        const differs = [];
        const a = getComputedStyle(strip), b = getComputedStyle(planted);
        for (const k of ['backgroundColor', 'backdropFilter', 'borderTopColor', 'borderTopWidth', 'boxShadow', ...(only ? [] : ['borderTopLeftRadius'])]) {
          if (a[k as 'color'] !== b[k as 'color']) differs.push(`plane ${k} ${a[k as 'color']} (Prismata ${b[k as 'color']})`);
        }
        for (const k of ['content', 'backgroundColor', 'filter', 'inset']) {
          const x = getComputedStyle(strip, '::before')[k as 'color'], y = getComputedStyle(planted, '::before')[k as 'color'];
          if (x !== y) differs.push(`haze ${k} ${x} (Prismata ${y})`);
        }
        /* A dock's buttons carry no material of their own, because Resin never
           contains Resin. */
        if (labels === 'bare') {
          for (const button of strip.querySelectorAll<HTMLElement>('button')) {
            const m = getComputedStyle(button);
            if (m.backdropFilter !== 'none') differs.push(`a button inside has its own backdrop ${m.backdropFilter}`);
            if (getComputedStyle(button, '::after').display !== 'none') differs.push('a button inside has its own sheen');
          }
        } else if (labels) {
          const items = [...strip.querySelectorAll(labels as string)];
          const current = items.find((el) => el.matches('[data-selected], [aria-selected=true], [aria-current]:not([aria-current=false])'));
          const other = items.find((el) => el !== current);
          /* Since R-A8 the selected segment's fill and contact shadow are
             Prismata's pill behind it (D-37), and the segment paints neither. So
             the pill is compared with the planted selected button for those,
             and must sit exactly under the segment; the segment for the rest. */
          /* In the plane: the strip itself, or the dock's inner row. */
          const pill = strip.querySelector<HTMLElement>(':scope > .pr-indicator.pill[data-placed], :scope > .pr-dock-inner > .pr-indicator.pill[data-placed]')!;
          const PAINT = ['backgroundColor', 'backgroundImage', 'boxShadow'];
          for (const [mine, prismata, state] of [[current, planted.children[0]!, 'selected'], [other, planted.children[1]!, 'unselected']] as [Element | undefined, Element, string][]) {
            if (!mine) { differs.push(`no ${state} label found`); continue; }
            const m = getComputedStyle(mine), c = getComputedStyle(prismata);
            const keys = only ?? ['backgroundColor', 'color', 'fontWeight', 'paddingTop', 'paddingLeft', 'minHeight', 'height', 'borderTopLeftRadius', 'boxShadow'];
            for (const k of new Set([...keys, ...(state === 'selected' ? PAINT : [])])) {
              if (state === 'selected' && PAINT.includes(k)) {
                if (!pill) { differs.push('no placed pill behind the selected label'); break; }
                const p = getComputedStyle(pill);
                if (p[k as 'color'] !== c[k as 'color']) differs.push(`pill ${k} ${p[k as 'color']} (Prismata ${c[k as 'color']})`);
                const bare = k === 'backgroundColor' ? 'rgba(0, 0, 0, 0)' : 'none';
                if (m[k as 'color'] !== bare) differs.push(`selected ${k} ${m[k as 'color']} over the pill (Prismata ${bare})`);
                continue;
              }
              if (m[k as 'color'] !== c[k as 'color']) differs.push(`${state} ${k} ${m[k as 'color']} (Prismata ${c[k as 'color']})`);
            }
          }
          if (pill && current) {
            const a = pill.getBoundingClientRect(), b = current.getBoundingClientRect();
            const off = Math.max(Math.abs(a.left - b.left), Math.abs(a.top - b.top), Math.abs(a.width - b.width), Math.abs(a.height - b.height));
            if (off >= 0.5) differs.push(`the pill is ${off.toFixed(2)}px off the selected label`);
          }
        }
        planted.remove();
        out.push(differs);
      }
      return out;
    }, [selector, labels, only] as [string, string, string[]?]);
    record(`${id}: a dock-surface strip was found`, seen.length > 0, `nothing matched ${selector}`);
    const wrong = seen.filter((differs) => differs.length > 0);
    record(`${id}: the strip is Prismata's dock`, wrong.length === 0, wrong.map((differs) => differs.join(', ')).join(' | '));
  }
}

/* ------------------------------------------- one check per Prismata surface
 *
 * Prismata 2.2.0 names what every component is made of from a closed vocabulary
 * (`@prismata/core/surfaces`), and each surface is a class. For one component
 * of each surface, an element of the same tag wearing the surface's class is
 * planted beside the component's own, and the two must agree on the recipe's
 * material: the fill, its image, the diffusion, the rim, the shadow, and both
 * paint layers. This is the R-19 gate, generalised (R-24 §3.3).
 *
 * Covered elsewhere, and not repeated here: `field` (every field in six stories,
 * above), `dock` (seven strips, above) and `choice` (the switch, above).
 * Not covered: `none`, which has no material to compare. `indicator` is
 * Prismata's own class on the component since 2.3.0 (R-25); what it shows is
 * checked by the relationship above, which is the part that can go wrong.
 *
 * `VERIFY_PLANT_RED=1` sabotages each component's fill before the comparison,
 * so every row here can be seen to fail on demand.
 */
{
  const RED = process.env['VERIFY_PLANT_RED'] === '1';
  const SURFACES: [string, string, string, string, string?][] = [
    // [surface, story, the component's element, the classes Prismata's recipe wears, what to press first]
    ['plastic', 'application-shell--shell', '[class*="_appShell_"]', 'pr-plastic'],
    ['frost', 'charts-chart-tooltip--default', '[class*="_tooltip_"]', 'pr-frost'],
    ['haze', 'data-display-data-view--a-grid', '[class*="_item_"]', 'pr-haze'],
    ['resin haze', 'data-display-image-compare--default', '[class*="_grip_"]', 'pr-resin-haze'],
    ['resin-panel', 'overlays-floating-surfaces--window', '[class*="_window_"]', 'pr-resin panel'],
    ['control', 'actions-button--neutral', 'button[class*="_button_"]', 'pr-button'],
    ['frost haze', 'inputs-choice-and-range--choices', '[class*="_chip_"]:not([class*="_removable_"])', 'pr-frost-haze pr-tag'],
    ['compact', 'inputs-choice-and-range--choices', '[class*="_removable_"]:not([data-selected])', 'pr-resin-haze pr-tag'],
    ['group', 'actions-icon-group-and-floating--groups', '.pr-group', 'pr-group'],
    ['stone', 'data-display-caption--overlaid', '[class*="_caption_"]', 'pr-stone'],
    ['overlay', 'overlays-dialog--default', '.pr-overlay[data-pr-wash]', 'pr-overlay', 'button'],
    ['dialog', 'overlays-dialog--default', '[role=dialog]', 'pr-dialog', 'button'],
    ['status', 'data-display-status-badge--default', '[class*="_statusBadge_"]', 'pr-status'],
    ['bubble', 'data-display-authored-bubble--default', '[class*="_bubble_"]', 'pr-bubble'],
    ['table', 'data-display-table--default', '[class*="_shell_"]', 'pr-table-scroll'],
    ['nav-item', 'navigation-links--destinations', 'a[class*="_navLink_"]:not([aria-current])', 'pr-nav-item'],
    ['bare', 'data-display-accordion--default', 'button[class*="_trigger_"]', 'pr-bare'],
    ['drag-handle', 'utilities-draghandle--default', 'button.pr-drag-handle', 'pr-bare pr-drag-handle'],
    ['native', 'inputs-text-and-choice--choice-family', 'select[class*="_native_"]', ''],
    /* The material variants (core 2.7.0 and 2.8.0, R-28): one component for each,
       wearing the variant in place of the rule it used to write by hand. */
    ['frost outcome', 'feedback-empty-state--truly-empty', '[class*="_empty_"]', 'pr-frost'],
    ['haze raised, in a frame', 'data-display-image--unavailable', '[class*="_image_"]', 'pr-haze raised'],
    /* The palette is a Resin frame, as a dialog is. The raised Haze plate is the
       highlighted row of a menu, held at the convex state on the overlays board. */
    ['palette frame', 'overlays-command-palette--palette', '[class*="_palette_"]', 'pr-dialog', 'button'],
    ['haze raised', 'overlays-board--every-state', '[role="menuitem"][data-prismata-state="convex"]', 'pr-haze raised'],
    ['frost', 'navigation-rails-and-bars--rail', '[class*="_rail_"]', 'pr-frost'],
    ['frost app bar', 'application-shell--shell', '[class*="_appBar_"]', 'pr-frost'],
    ['frost sheet flat', 'overlays-drawer--modal-focus', '[class*="_panel_"]', 'pr-frost sheet flat', 'button:has-text("Open the end drawer")'],
    ['frost reading', 'feedback-toast--success', '[class*="_toast_"]', 'pr-frost reading'],
    ['resin flat', 'inputs-choice-and-range--ranges', '[class*="_body_"]', 'pr-resin flat'],
    ['resin dial', 'inputs-choice-and-range--ranges', '[class*="_dial_"]', 'pr-resin'],
    /* Prismata 2.0's box, not the outlined platform box (R-36, 22 November 2026). */
    ['choice', 'inputs-choice-and-range--choices', '[class*="_choice_"]:not([data-selected]) [class*="_box_"]', 'pr-choice'],
    ['field block', 'inputs-text-and-choice--text-family', '[class*="_shell_"].block', 'pr-field-shell block'],
  ];
  /* Differences that are decisions, each with where it is recorded. Anything not
     named here fails. */
  const ALLOWED: Record<string, Record<string, string>> = {
    bare: {
      borderTopColor: 'a bare control that had `border: 0` keeps it (R-24 §3.2)',
      borderTopWidth: 'as above',
    },
    'drag-handle': {
      backgroundImage: 'the grip is core\'s icon (IC-1), which took the place of the recipe\'s dot grid',
    },
    'frost reading': {
      '::after inset': 'the board ends the fill before the actions beside it (build.js toastBody)',
      '::after boxShadow': 'the board raises the reading fill of a message (build.js readingFill), where core\'s lies flat',
    },
    'frost haze': {
      '::after inset': 'the board\'s chip is 32 high with its face 3 inside the rim (build.js chipCell), where core\'s tag is the 48 floor',
    },
    compact: {
      '::before inset': 'the board\'s chip is 32 high with its face 3 inside the rim (build.js chipCell), where core\'s tag is the 48 floor',
    },
    status: {
      '::after inset': 'the board\'s pill has its fill 2 inside the rim (build.js statusBadgeCell), where core\'s frame has 8',
    },
    'haze raised': {
      borderTopColor: 'the palette\'s own `--pr-edge` boundary, outside the Haze recipe (R-28)',
    },
  };
  const PROPS = ['backgroundColor', 'backgroundImage', 'backdropFilter', 'borderTopColor', 'borderTopWidth', 'boxShadow'];
  const LAYER = ['content', 'display', 'backgroundColor', 'backgroundImage', 'filter', 'inset', 'boxShadow'];
  for (const [surface, id, selector, classes, press] of SURFACES) {
    await open(id, '#storybook-root');
    if (press) {
      await page.locator(`#storybook-root ${press}`).first().click();
      await page.waitForSelector(selector, { timeout: 20_000 }).catch(() => {});
      await page.waitForTimeout(700);
    } else {
      /* A surface that portals out of the root, such as a held menu, arrives a tick after the story. */
      await page.waitForSelector(selector, { timeout: 3000 }).catch(() => {});
    }
    /* An arrival moves the material too (c66uh), and a busy machine can still be
       playing it here. Read the surface once it is at rest. One that never comes
       to rest is read as it is, and fails below. */
    await page.waitForFunction(() => document.getAnimations().every((one) =>
      one.playState !== 'running' || one.effect?.getComputedTiming().endTime === Infinity), undefined, { timeout: 5000 }).catch(() => {});
    const seen = await page.evaluate(([selector, classes, PROPS, LAYER, RED]: [string, string, string[], string[], boolean]) => {
      const mine = document.querySelector<HTMLElement>(selector);
      if (!mine) return null;
      /* The transition is removed, because a button's `transition: background`
         reports the value it is animating from and the sabotage would read as no
         change. */
      if (RED) { mine.style.setProperty('transition', 'none', 'important'); mine.style.setProperty('background-color', 'rgb(255, 0, 0)', 'important'); }
      const planted = document.createElement(mine.tagName.toLowerCase());
      if (classes) planted.className = classes;
      if (mine.tagName === 'BUTTON') planted.setAttribute('type', 'button');
      /* Core draws a dialog's frame layer only around its reading surface. */
      if (mine.querySelector(':scope > .pr-dialog-reading')) planted.innerHTML = '<div class="pr-dialog-reading"></div>';
      mine.parentElement!.append(planted);
      const differs = [];
      const a = getComputedStyle(mine), b = getComputedStyle(planted);
      for (const k of PROPS) if (a[k as 'color'] !== b[k as 'color']) differs.push(`${k} ${a[k as 'color'].slice(0, 70)} (Prismata ${b[k as 'color'].slice(0, 70)})`);
      for (const pseudo of ['::before', '::after']) {
        const x = getComputedStyle(mine, pseudo), y = getComputedStyle(planted, pseudo);
        const on = (s: CSSStyleDeclaration): boolean => s.content !== 'none' && s.display !== 'none';
        if (on(x) !== on(y)) { differs.push(`${pseudo} ${on(x) ? 'painted' : 'absent'} (Prismata ${on(y) ? 'painted' : 'absent'})`); continue; }
        if (!on(x)) continue;
        for (const k of LAYER) if (x[k as 'color'] !== y[k as 'color']) differs.push(`${pseudo} ${k} ${x[k as 'color'].slice(0, 50)} (Prismata ${y[k as 'color'].slice(0, 50)})`);
      }
      planted.remove();
      if (RED) { mine.style.removeProperty('background-color'); mine.style.removeProperty('transition'); }
      return differs;
    }, [selector, classes, PROPS, LAYER, RED] as [string, string, string[], string[], boolean]);
    record(`the ${surface} surface: ${id} has the component to compare`, seen !== null, `nothing matched ${selector}`);
    if (seen) {
      const allowed = ALLOWED[surface] ?? {};
      const wrong = seen.filter((one) => !Object.keys(allowed).some((key) => one.startsWith(`${key} `)));
      record(`the ${surface} surface: the component is Prismata's ${classes || 'element recipe'}`, wrong.length === 0, wrong.join(', '));
    }
  }
}

/* ------------------------------------------ a glyph sits in the middle of its control
 *
 * An icon in an inline box stands on the text baseline, a few pixels high, and
 * nothing about its size, colour or name changes. */
for (const id of ['actions-icon-group-and-floating--icons', 'actions-icon-group-and-floating--every-state', 'media-video-player--with-settings', 'overlays-drawer--not-modal']) {
  await open(id, '#storybook-root button svg');
  const off = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('button')].flatMap((button) => {
    const glyph = button.querySelector('svg');
    if (!glyph || (button.textContent ?? '').trim() !== '') return [];
    const a = button.getBoundingClientRect(), b = glyph.getBoundingClientRect();
    if (!a.width || !b.width) return [];
    const x = (b.left + b.right - a.left - a.right) / 2, y = (b.top + b.bottom - a.top - a.bottom) / 2;
    return Math.abs(x) > 1 || Math.abs(y) > 1 ? [`${button.getAttribute('aria-label') ?? 'a button'} by ${x.toFixed(1)}, ${y.toFixed(1)}`] : [];
  }));
  record(`every glyph is centred in its control (${id})`, off.length === 0, off.join('; '));
}

/* ------------------------- a locked sign-in card goes quiet, and its way out does not */
{
  await open('blocks-authblock--locked', '#storybook-root fieldset');
  const seen = await page.evaluate(() => {
    const strength = (selector: string): number => {
      let by = 1;
      for (let at = document.querySelector(selector); at; at = at.parentElement) by *= Number(getComputedStyle(at).opacity);
      return +by.toFixed(2);
    };
    const haze = Number(getComputedStyle(document.querySelector('#storybook-root form')!.closest('.pr-haze')!, '::before').opacity);
    return { haze, title: strength('#storybook-root h1'), field: strength('#storybook-root fieldset input'), submit: strength('#storybook-root button[type=submit]'), show: strength('#storybook-root fieldset button'), link: strength('#storybook-root [class*=alternatives] :is(a, button)'), note: strength('#storybook-root [role=alert]') };
  });
  /* The board's own figure, record/seed.json's control.states.disabled.opacity. */
  const quiet = 0.55;
  record('a locked sign-in card dims its Haze, title, fields and button alike, as far as the board does, and leaves its note and links at full strength',
    seen.haze === quiet && seen.title === quiet && seen.field === quiet && seen.submit === quiet && seen.show === quiet && seen.note === 1 && seen.link === 1, JSON.stringify(seen));
}

await browser.close();

console.log(JSON.stringify({
  suite: 'what a state looks like',
  storybook: ORIGIN,
  checks: checks.length,
  failures,
}, null, 2));

if (failures.length) {
  console.error('\nA state that is not visible is a state that is not communicated.');
  console.error('Every assertion here is a relationship, not a colour: if one fails, the rule');
  console.error('it describes is not reaching the element, whatever the stylesheet says.');
  process.exit(1);
}
