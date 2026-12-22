/* Which of this library's declarations beat core's, in a browser.
 *
 * Core's rules sit in cascade layers and a CSS module's do not, so any property
 * a module sets wins over core's, whatever the selectors. Most of what the
 * modules set is theirs to set. What matters is an element that wears a core
 * class and has one of that class's own values replaced: it was right when it
 * was written, and stays behind when core moves.
 *
 * For every story, each element wearing a core class is asked which module
 * declarations on it also have a core declaration beneath them. Each is taken
 * away for a moment, and counts only if the computed value then changes.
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
  ['cell[data-today]:not([data-selected]) | color | pr-haze', 'on purpose: the board draws today in the info ink on the info surface (build.js pickerCell)'],
  ['segment | border-top-left-radius | pr-control', 'on purpose: each segment is a pill so the travelling patch has pill ends; core squares the interior corners of a group'],
  ['trigger | min-height | pr-field-shell', 'a trigger is the shell and the control at once, so it takes the height a shell reaches around its control'],
  ['card | padding-bottom | pr-resin-haze', 'waits for feedback: the padding leaves out core\'s 1px boundary'],
  ['card | padding-top | pr-resin-haze', 'waits for feedback: the padding leaves out core\'s 1px boundary'],
  ['content[data-pinned] | border-top-left-radius | pr-resin', 'on purpose: a pinned bar is a panel, not a pill'],
  ['control | background-color | pr-haze', 'waits for navigation: the stepper\'s control'],
  ['delta[data-state="negative"] | color | pr-haze', 'on purpose: the ink of the signal it reports'],
  ['delta[data-state="neutral"] | color | pr-haze', 'on purpose: the ink of the signal it reports'],
  ['delta[data-state="positive"] | color | pr-haze', 'on purpose: the ink of the signal it reports'],
  ['discount | color | pr-haze', 'on purpose: the ink of the signal it reports'],
  ['event[data-status="current"] .marker | box-shadow | pr-resin', 'waits for data-display'],
  ['handle | border-top-left-radius | pr-resin', 'on purpose: a divider\'s hit area has no corners'],
  ['item[data-current] .row | color | pr-haze', 'waits for navigation'],
  ['item[data-selected] .node | color | pr-haze', 'waits for data-display'],
  ['kbd | border-top-left-radius | pr-frost-haze', 'waits for data-display'],
  ['kbd | box-shadow | pr-frost-haze', 'waits for data-display'],
  ['option[data-disabled] | color | pr-haze', 'on purpose: a quiet option takes the quiet ink'],
  ['option[data-selected] | border-top-width | pr-haze', 'waits for commerce: 3.x marked a choice with a 2px border, where core dips it'],
  ['overlaid | color | pr-stone', 'on purpose: a caption over a picture takes the full ink'],
  ['pill | gap | pr-button', 'waits for commerce'],
  ['pill[data-selected] | border-top-width | pr-haze', 'waits for commerce: 3.x marked a choice with a 2px border, where core dips it'],
  ['row[aria-current="true"], .row[aria-pressed="true"], .row[data-selected] | color | pr-haze', 'waits for data-display'],
  ['stepper[data-shape="marker"] .step[data-state="current"] .marker | box-shadow | pr-resin', 'waits for navigation'],
  ['stepper[data-shape="pill"] .step[data-state="current"] .control | border-top-width | pr-haze', 'waits for navigation'],
  ['thumb | box-shadow | pr-resin', 'on purpose: a colour picker\'s thumb needs a ring that shows on any colour'],
  ['variant[data-disabled] | color | pr-haze', 'on purpose: a quiet option takes the quiet ink'],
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
    for (const rule of above) for (const property of PROPERTIES) {
      const value = rule.style.getPropertyValue(property);
      if (!value || !beneath.some((one) => one.style.getPropertyValue(property))) continue;
      const priority = rule.style.getPropertyPriority(property), drawn = style.getPropertyValue(property);
      rule.style.removeProperty(property);
      const coreDraws = style.getPropertyValue(property);
      rule.style.setProperty(property, value, priority);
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
      await page.waitForSelector('#storybook-root > *', { state: 'attached', timeout: 10_000 });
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
