/* Which of this library's declarations beat core's, in a browser.
 *
 * Core's rules sit in cascade layers and a CSS module's do not, so any property
 * a module sets wins over core's, whatever the selectors. Most of what the
 * modules set is theirs to set. What matters is an element that wears a core
 * class and has one of that class's own values replaced: it was right when it
 * was written, and stays behind when core moves.
 *
 * For every story, each element wearing a core class is asked which properties
 * both a module and core declare on it. The modules' declarations of one are
 * taken away for a moment, and count only if the computed value then changes.
 *
 * `.pr-bare` is left out: it is core's control with no coat, for a component to
 * lay out as it needs.
 *
 * KNOWN holds what is there on purpose or waits for its category's pass. An
 * entry that no longer applies fails too, so the list only gets shorter.
 *
 *   node scripts/verify-overrides.ts                         # Storybook on 6006
 *   OVERRIDES_STORIES=actions- node scripts/verify-overrides.ts
 *   OVERRIDES_PLANT=1 OVERRIDES_STORIES=actions- node scripts/verify-overrides.ts   # must catch a fault
 */
import { cpus } from 'node:os';
import { chromium } from 'playwright';

const ORIGIN = process.env['STORYBOOK_ORIGIN'] ?? 'http://127.0.0.1:6006';
const ONLY = process.env['OVERRIDES_STORIES'] ?? '';
const PLANT = process.env['OVERRIDES_PLANT'] === '1';
const PAGES = Math.max(2, Math.min(6, cpus().length - 2));

/* `module class | property | core class`, and why it stays. */
const KNOWN = new Map<string, string>([
  ['bar | gap | pr-resin', 'the board: the transport\'s controls are 16 apart (build.js transport)'],
  ['bar, .lead, .trail | gap | pr-resin', 'a player in little room takes the small floors'],
  ['frame > .player | gap | pr-haze.pr-media', 'the board: the transport is 16 under the cover (build.js audioCell)'],
  ['framed > .handle | border-top-left-radius | pr-resin', 'the board: the handle is 20 by 44 with a corner of 8 (build.js resizableCell)'],
  ['resin | gap | pr-dock', 'the board: a floating plane\'s tools are 16 apart (build.js toolbarCell)'],
  ['control[data-selected] .fill | color | pr-haze', 'the board: a chosen card takes the ink core gives a selected label (build.js cardCell)'],
  ['badge:not(.dot) | font-weight | pr-frost-haze', 'the board: a badge 32 high, its figure at 800 (build.js badgePill)'],
  ['badge:not(.dot) | padding-left | pr-frost-haze', 'the board: a badge 32 high, its figure at 800 (build.js badgePill)'],
  ['badge:not(.dot) | padding-right | pr-frost-haze', 'the board: a badge 32 high, its figure at 800 (build.js badgePill)'],
  ['delta | padding-bottom | pr-frost-haze', 'the board: a pill 36 high with its glyph 10 in (build.js deltaBadgeCell)'],
  ['delta | padding-left | pr-frost-haze', 'the board: a pill 36 high with its glyph 10 in (build.js deltaBadgeCell)'],
  ['delta | padding-right | pr-frost-haze', 'the board: a pill 36 high with its glyph 10 in (build.js deltaBadgeCell)'],
  ['delta | padding-top | pr-frost-haze', 'the board: a pill 36 high with its glyph 10 in (build.js deltaBadgeCell)'],
  ['empty | color | pr-haze', 'the board: the line that says there is nothing takes the quiet ink'],
  ['grip | border-top-left-radius | pr-resin-haze', 'the board: the compare grip is a pill 76 by 44 (build.js imageCompareCell)'],
  ['grip | padding-bottom | pr-resin-haze', 'the board: the compare grip is a pill 76 by 44 (build.js imageCompareCell)'],
  ['grip | padding-left | pr-resin-haze', 'the board: the compare grip is a pill 76 by 44 (build.js imageCompareCell)'],
  ['grip | padding-right | pr-resin-haze', 'the board: the compare grip is a pill 76 by 44 (build.js imageCompareCell)'],
  ['grip | padding-top | pr-resin-haze', 'the board: the compare grip is a pill 76 by 44 (build.js imageCompareCell)'],
  ['statusBadge | border-top-left-radius | pr-frost-haze', 'the board: a pill 43 high with its well 8 in (build.js statusBadgeCell)'],
  ['statusBadge | padding-bottom | pr-frost-haze', 'the board: a pill 43 high with its well 8 in (build.js statusBadgeCell)'],
  ['statusBadge | padding-left | pr-frost-haze', 'the board: a pill 43 high with its well 8 in (build.js statusBadgeCell)'],
  ['statusBadge | padding-right | pr-frost-haze', 'the board: a pill 43 high with its well 8 in (build.js statusBadgeCell)'],
  ['statusBadge | padding-top | pr-frost-haze', 'the board: a pill 43 high with its well 8 in (build.js statusBadgeCell)'],
  ['cell[data-today]:not([data-selected]) | color | pr-haze', 'on purpose: the board draws today in the info ink on the info surface (build.js pickerCell)'],
  ['strip > .segment | border-top-left-radius | pr-control', 'on purpose: each segment is a pill so the travelling patch has pill ends; core squares the interior corners of a group'],
  ['cell[data-selected] | color | pr-haze', 'the board: a chosen cell takes the ink core gives a selected label (build.js cellsCell markInk)'],
  ['file[data-prismata-signal="danger"] | color | pr-haze', 'the board: a row takes the ink of its signal (build.js fileRow)'],
  ['file[data-prismata-signal="success"] | color | pr-haze', 'the board: a row takes the ink of its signal (build.js fileRow)'],
  ['content[data-pinned] | border-top-left-radius | pr-resin', 'on purpose: a pinned bar is a panel, not a pill'],
  ['control | background-color | pr-haze', 'waits for commerce: checkout steps'],
  ['dialog | width | pr-dialog', 'on purpose: the surface fills the scrim\'s measure up to its reading width, where core shrinks it to its content (seen when the content is narrow, as on the overlays board)'],
  ['delta[data-state="negative"] | color | pr-frost-haze', 'on purpose: the ink of the signal it reports'],
  ['delta[data-state="neutral"] | color | pr-frost-haze', 'on purpose: the ink of the signal it reports'],
  ['delta[data-state="positive"] | color | pr-frost-haze', 'on purpose: the ink of the signal it reports'],
  ['discount | color | pr-haze', 'on purpose: the ink of the signal it reports'],
  ['event[data-status="current"] .marker | box-shadow | pr-resin', 'the board: the current event\'s marker dips under the selected tint (build.js timelineCell)'],
  ['handle | border-top-left-radius | pr-resin', 'on purpose: a divider\'s hit area has no corners'],
  ['item[data-current] .row | color | pr-haze', 'the board: a chosen row takes the ink core gives a selected label (build.js navTreeCell)'],
  ['item[data-selected] .node | color | pr-haze', 'the board: a chosen node takes the ink core gives a selected label (build.js orgChartCell)'],
  ['kbd | border-top-left-radius | pr-frost-haze', 'the board: a key cap has corners of 8 (build.js kbdCap)'],
  ['kbd | box-shadow | pr-frost-haze', 'the board: a key cap stands on a lower rim of 2 (build.js kbdCap)'],
  ['option[data-disabled] | color | pr-haze', 'on purpose: a quiet option takes the quiet ink'],
  ['option[data-selected] | border-top-width | pr-haze', 'waits for commerce: 3.x marked a choice with a 2px border, where core dips it'],
  ['pill | gap | pr-button', 'waits for commerce'],
  ['pill[data-selected] | border-top-width | pr-haze', 'waits for commerce: 3.x marked a choice with a 2px border, where core dips it'],
  ['stepper[data-shape="marker"] .step[data-state="current"] .marker | box-shadow | pr-resin', 'the board: the current step dips'],
  ['stepper[data-shape="pill"] .step[data-state="current"] .control | border-top-width | pr-haze', 'waits for commerce: checkout steps'],
  ['thumb | box-shadow | pr-resin', 'on purpose: a colour picker\'s thumb needs a ring that shows on any colour'],
  ['variant[data-disabled] | color | pr-haze', 'on purpose: a quiet option takes the quiet ink'],
  ['item | border-top-left-radius | pr-haze', 'the board: a bottom navigation tile, which core has no recipe for'],
  ['item | font-weight | pr-haze', 'the board: a bottom navigation tile, which core has no recipe for'],
  ['item | padding-bottom | pr-haze', 'the board: a bottom navigation tile, which core has no recipe for'],
  ['item | padding-left | pr-haze', 'the board: a bottom navigation tile, which core has no recipe for'],
  ['item | padding-right | pr-haze', 'the board: a bottom navigation tile, which core has no recipe for'],
  ['item | padding-top | pr-haze', 'the board: a bottom navigation tile, which core has no recipe for'],
  ['item:is(:focus-visible, [data-prismata-state="focus"]) | box-shadow | pr-haze', 'the focus ring, on a tile core gives none'],
  ['item[data-focus-visible] .row | box-shadow | pr-haze', 'the focus ring, on a tree row core gives none'],
  ['item[data-selected] .row | box-shadow | pr-haze', 'the board: a chosen tree row'],
  ['item[data-selected] .row | color | pr-haze', 'the board: a chosen tree row'],
  ['stepper[data-shape="marker"] .step[data-state="complete"] .marker | box-shadow | pr-resin', 'the board: a finished step is raised'],
  ['stepper[data-shape="pill"] .control | gap | pr-haze', 'waits for commerce'],
  ['strip | gap | pr-dock', 'the board: a tab strip is slimmer than the dock'],
  ['strip | padding-bottom | pr-dock', 'the board: a tab strip is slimmer than the dock'],
  ['strip | padding-left | pr-dock', 'the board: a tab strip is slimmer than the dock'],
  ['strip | padding-right | pr-dock', 'the board: a tab strip is slimmer than the dock'],
  ['strip | padding-top | pr-dock', 'the board: a tab strip is slimmer than the dock'],
  ['toc | border-top-left-radius | pr-resin', 'the board: a 28px frame'],
  ['tree | border-top-left-radius | pr-resin', 'the board: a 28px frame'],
  ['trigger | gap | pr-nav-item', 'the board: a menu trigger\'s label and chevron'],
  ['match | background-color | pr-haze', 'on purpose: a match lies on Haze, where core tints a `mark` in prose'],
]);

interface Found { selector: string; property: string; core: string; drawn: string; coreDraws: string }

const audit = (): Found[] => {
  const PROPERTIES = [
    'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'min-height', 'height', 'min-width', 'width', 'gap',
    'border-top-width', 'border-top-color', 'border-top-left-radius', 'box-shadow', 'outline-width', 'outline-offset',
    'background-color', 'background-image', 'color', 'opacity', 'font-size', 'font-weight',
  ];
  const core: CSSStyleRule[] = [], modules: CSSStyleRule[] = [];
  const walk = (rules: CSSRuleList, layered: boolean): void => {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) {
        if (layered) core.push(rule);
        else if (/\._[\w-]+_\w+_\d+/.test(rule.selectorText)) modules.push(rule);
      }
      if (rule instanceof CSSMediaRule && !matchMedia(rule.conditionText).matches) continue;
      if (rule instanceof CSSSupportsRule && !CSS.supports(rule.conditionText)) continue;
      if ('cssRules' in rule && !(rule instanceof CSSKeyframesRule)) walk((rule as CSSGroupingRule).cssRules, layered || rule instanceof CSSLayerBlockRule);
    }
  };
  for (const sheet of document.styleSheets) { try { walk(sheet.cssRules, false); } catch { /* another origin's sheet */ } }
  const on = (element: Element, rule: CSSStyleRule): boolean => { try { return element.matches(rule.selectorText); } catch { return false; } };

  const found: Found[] = [];
  for (const element of document.body.querySelectorAll<HTMLElement>('[class*="pr-"]:not(.pr-bare)')) {
    if (!element.getClientRects().length) continue;
    const beneath = core.filter((rule) => on(element, rule)), above = modules.filter((rule) => on(element, rule));
    if (!beneath.length || !above.length) continue;
    const style = getComputedStyle(element);
    for (const property of PROPERTIES) {
      if (!beneath.some((one) => one.style.getPropertyValue(property))) continue;
      const set = above.filter((one) => one.style.getPropertyValue(property))
        .map((rule) => ({ rule, value: rule.style.getPropertyValue(property), priority: rule.style.getPropertyPriority(property) }));
      const drawn = style.getPropertyValue(property);
      let rule: CSSStyleRule | undefined, coreDraws = drawn;
      for (const one of set) {
        one.rule.style.removeProperty(property);
        const now = style.getPropertyValue(property);
        /* The one whose going changed the value is the one that was winning. */
        if (now !== coreDraws) { rule ??= one.rule; coreDraws = now; }
      }
      for (const one of set) one.rule.style.setProperty(property, one.value, one.priority);
      if (!rule) continue;
      if (drawn === coreDraws) continue;
      /* Two values that draw the same thing: a colour on a border with no width,
         and two radii that both round the element all the way. */
      if (property === 'border-top-color' && Number.parseFloat(style.borderTopWidth) === 0) continue;
      if (property === 'border-top-left-radius') {
        const half = Math.min(element.offsetWidth, element.offsetHeight) / 2;
        const px = (radius: string): number => (radius.endsWith('%') ? (Number.parseFloat(radius) / 50) * half : Number.parseFloat(radius));
        if (px(drawn) >= half && px(coreDraws) >= half) continue;
      }
      found.push({
        selector: rule.selectorText.replace(/_([\w-]+?)_\w+_\d+/g, '$1').replace(/^\./, ''), property,
        core: [...element.classList].filter((name) => name.startsWith('pr-')).sort().join('.'), drawn, coreDraws,
      });
    }
  }
  return found;
};

const index = await fetch(`${ORIGIN}/index.json`).then((response) => response.json() as Promise<{ entries: Record<string, { id: string; type: string }> }>);
const queue = Object.values(index.entries).filter((entry) => entry.type === 'story' && entry.id.startsWith(ONLY)).map((entry) => entry.id);
const stories = queue.length;
const seen = new Map<string, Found & { stories: Set<string> }>();
const failures: string[] = [];
const browser = await chromium.launch();

async function worker(): Promise<void> {
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, reducedMotion: 'reduce' });
  for (let id = queue.shift(); id; id = queue.shift()) {
    try {
      await page.goto(`${ORIGIN}/iframe.html?id=${id}&viewMode=story`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#storybook-root > *', { state: 'attached', timeout: 45_000 });
      /* A transition would report the value it is passing through. */
      await page.addStyleTag({ content: '*,*::before,*::after { transition: none !important; animation: none !important; }' });
      if (PLANT) await page.addStyleTag({ content: '._planted_0abcd_1, .pr-button:not(._planted_0abcd_1) { min-height: 40px; }' });
      for (const one of await page.evaluate(audit)) {
        const key = `${one.selector} | ${one.property} | ${one.core}`;
        const entry = seen.get(key) ?? { ...one, stories: new Set<string>() };
        entry.stories.add(id);
        seen.set(key, entry);
      }
    } catch (error) {
      failures.push(`${id}: could not be measured (${(error as Error).message.split('\n')[0]})`);
    }
  }
  await page.close();
}
await Promise.all(Array.from({ length: PAGES }, () => worker()));
await browser.close();

for (const [key, one] of seen) {
  if (!KNOWN.has(key)) failures.push(`${key}: draws ${one.drawn}, core draws ${one.coreDraws} (${[...one.stories][0]}${one.stories.size > 1 ? ` and ${one.stories.size - 1} more` : ''})`);
}
if (PLANT) {
  const caught = failures.some((line) => line.includes('planted') && line.includes('min-height'));
  console.log(JSON.stringify({ suite: 'overrides of core, planted fault', caught }, null, 2));
  process.exit(caught ? 0 : 1);
}
if (!ONLY) for (const key of KNOWN.keys()) if (!seen.has(key)) failures.push(`${key}: listed in KNOWN, and no longer overrides core. Take it off the list`);

console.log(JSON.stringify({ suite: 'overrides of core', stories, known: [...KNOWN].filter(([key]) => seen.has(key)).map(([key, why]) => `${key}: ${why}`), failures: failures.sort() }, null, 2));
if (failures.length) {
  console.error('\nA module here replaces a value core draws on its own class. Take the declaration away, or');
  console.error('name it in KNOWN with the reason it stays.');
  process.exit(1);
}
