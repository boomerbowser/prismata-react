/* Write scripts/conformance-reference.json: the numbers verify-conformance holds React to.
 *
 * They come from the Sketch baseline's own record in core's repository, at the tag of
 * the core release this library installs, so a checkout on some other branch cannot
 * change them. Only numbers are written here. The baseline's pictures stay in core.
 *
 *   PRISMATA_CORE_REPO=… node scripts/build-conformance-reference.ts          # write it
 *   PRISMATA_CORE_REPO=… node scripts/build-conformance-reference.ts --check  # fail if it is out of date
 *
 * Run it after moving to another core release.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { coreCheckout } from './core-checkout.ts';
import { MODES, PALETTES, splitTop, type Mode, type Reference } from './conformance-values.ts';

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'conformance-reference.json');
const repo = coreCheckout();
if (!repo) {
  console.error('Cannot find core\'s repository beside this one (../core). Set PRISMATA_CORE_REPO to its folder.');
  process.exit(1);
}
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { version } = JSON.parse(readFileSync(join(ROOT, 'node_modules/@prismata/core/package.json'), 'utf8')) as { version: string };
const read = (path: string): string =>
  execFileSync('git', ['-C', repo, 'show', `v${version}:baseline/${path}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

interface Seed {
  palettes: Record<string, Record<Mode, { colours: Record<string, { rgb: number[]; alpha: number }> }>>;
  control: { shell: { rim: string } };
  darkProposals?: { ruled?: { q9?: { palettes: string[]; boost: number } } };
}
const seed = JSON.parse(read('record/seed.json')) as Seed;

/* What CSS must write to paint the boards' layers. Sketch paints a list last on top
   and CSS first on top, so the order reverses. Sketch draws a blur of R as sigma
   0.435R and CSS as R/2, so an inner blur is written at 0.87 of itself. (The record
   already converts outer ones.) Where a shell's rim is a border, its inset shadows
   start 1px in, and a -1px spread puts them back at the outer edge. */
const asDrawn = (list: string, rimmed: boolean): string => splitTop(list.replace(/\/\*[\s\S]*?\*\//g, '')).reverse()
  .map((layer) => layer.replace(/^(inset\s+\S+\s+\S+\s+)([\d.]+)px/, (_, head: string, blur: string) => `${head}${+(Number(blur) * 0.87).toFixed(4)}px${rimmed ? ' -1px' : ''}`))
  .join(', ');
/* R-44: dark Graphite and Fog draw hover and pressed at 1.6 times their strength. The
   boards draw it and the reference stylesheets leave it out. */
const boosted = (list: string, by: number): string => splitTop(list.replace(/\/\*[\s\S]*?\*\//g, ''))
  .map((layer) => layer.replace(/\/\s*([\d.]+)\s*\)/, (_, a: string) => `/ ${Math.min(1, +(Number(a) * by).toFixed(4))})`)).join(', ');

const reference: Reference = { core: version, values: {}, rims: {}, depth: {}, motion: { press: 0, state: 0, spatial: 0, exit: 0, flow: 0 } };
const strong = seed.darkProposals?.ruled?.q9;
for (const palette of PALETTES) {
  const css = read(`handoff/reference/${palette}.css`);
  const values = {} as Record<Mode, Record<string, string>>;
  const rims = {} as Record<Mode, string>;
  for (const mode of MODES) {
    const block = new RegExp(`data-prismata-mode="${mode}"\\]\\s*\\{([\\s\\S]*?)\\n\\}`).exec(css)?.[1];
    if (!block) throw new Error(`${palette}.css has no ${mode} block`);
    const own: Record<string, string> = {};
    for (const [, name, value] of block.matchAll(/(--pr-button-[a-z-]+):\s*([\s\S]*?);/g)) {
      let v = value!.replace(/\s+/g, ' ').trim();
      if (mode === 'dark' && strong?.palettes.includes(palette) && /^--pr-button-(hover|hover-face|pressed)-shadow$/.test(name!)) v = boosted(v, strong.boost);
      /* A standalone button has no border: its rim is its list's top layer, so its
         own list (`-glass`) starts at the outer edge with no spread. */
      const state = /^--pr-button-(default|hover|pressed|loading)-shadow$/.exec(name!)?.[1];
      if (state) own[`--pr-button-${state}-glass`] = asDrawn(v, false);
      own[name!] = /shadow$/.test(name!) ? asDrawn(v, name !== '--pr-button-hover-face-shadow') : v;
    }
    values[mode] = own;
    const rim = seed.palettes[palette]![mode].colours[seed.control.shell.rim]!;
    rims[mode] = `inset 0px 0px 0px 1px rgba(${rim.rgb.join(', ')}, ${rim.alpha})`;
  }
  reference.values[palette] = values;
  reference.rims[palette] = rims;
}

/* The ruled reading (R-51) sits with the baseline's exports, which core doesn't commit,
   so it is read from the checkout's folder. It is the text Meridian ruled on. */
for (const m of readFileSync(join(repo, 'baseline/exports/review/depth-reading-palettes.txt'), 'utf8').matchAll(/^(✗ | {2})(\w+) (\w+)\s+(hover|pressed)\s+(ring|pad)\s+light ([+-][\d.]+)\s+dark ([+-][\d.]+) L\*/gm)) {
  reference.depth[`${m[2]!.toLowerCase()} ${m[3]} ${m[4]} ${m[5]}`] = { light: Number(m[6]), dark: Number(m[7]), ruledAsDrawn: m[1] === '✗ ' };
}

/* The four small timings run twice as long since R-42 with R-45. The reference file
   still gives 3.2.2's, and the record of changes says which were doubled. */
const timing = (JSON.parse(read('handoff/reference/loading-motion.json')) as { tokens: Record<string, number> }).tokens;
const recorded = JSON.parse(read('record/changes-from-3.2.2.json')) as { path: string; ruling: string }[] | { changes: { path: string; ruling: string }[] };
const changes = Array.isArray(recorded) ? recorded : recorded.changes;
for (const key of Object.keys(reference.motion) as (keyof Reference['motion'])[]) {
  reference.motion[key] = timing[key]! * (changes.some((c) => c.path === `motion.${key}` && /R-42/.test(c.ruling)) ? 2 : 1);
}

/* The counts the report gives. Fewer means a file changed shape and something was not read. */
const counted = PALETTES.reduce((n, p) => n + MODES.reduce((k, m) => k + Object.keys(reference.values[p]![m]).length, 0), 0);
const readings = Object.keys(reference.depth).length;
const asRuled = Object.values(reference.depth).filter((r) => r.ruledAsDrawn).length;
if (readings !== 160 || asRuled !== 27 || counted < 300) throw new Error(`read ${counted} values, ${readings} depth readings and ${asRuled} ruled as drawn; expected about 320, 160 and 27`);

const text = `${JSON.stringify(reference, null, 1)}\n`;
if (process.argv.includes('--check')) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== text) {
    console.error('scripts/conformance-reference.json is not what the installed core\'s baseline draws. Run node scripts/build-conformance-reference.ts.');
    process.exit(1);
  }
  console.log(`The conformance reference matches core ${version}'s baseline.`);
} else {
  writeFileSync(OUT, text);
  console.log(`Wrote ${counted} button values, ${readings} depth readings (${asRuled} ruled as drawn) and five timings from core ${version}'s baseline.`);
}
