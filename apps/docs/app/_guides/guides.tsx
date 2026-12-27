/* The written guides other than Motion.
 *
 * Each one restates nothing core publishes as a value: the palettes, the
 * defaults, the ranges, the choices, what sits on what and the custom
 * properties below are read from the installed @prismata/core at build time,
 * and every behaviour described is the library's own, checked against its
 * source (src/theme, src/form, src/components/SSRProvider, NoSsr). Server only.
 *
 * Theming follows the Guide board. The others have no board and use its
 * template: words on the page, and what they explain live in a Frost panel. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactNode } from 'react';
import NextLink from 'next/link';
import { Accordion, Kbd } from '@prismata/react';
import flat from '@prismata/core/flat';
import preferences from '@prismata/core/core/preferences';
import vocabulary from '@prismata/core/surfaces';
import { demoSource } from '../../lib/demo-source';
import { ServerDemo } from '../_docs/ServerDemo';
import { Code } from '../_site/Code';
import { DemoFrame } from '../_site/DemoFrame';
import { TablePanel } from '../_site/TablePanel';
import { MATERIALS, MaterialScene, type MaterialId } from '../_surfaces/MaterialScene';
import { OverlayScenes, PaletteScenes } from './ThemeScenes';

const core = flat as unknown as { default: Record<string, string | number | boolean>; palettes: Record<string, unknown> };
const { RANGES, CHOICES } = preferences as unknown as { RANGES: Record<string, [number, number]>; CHOICES: Record<string, string[]> };

const c = (s: string) => <code className="inline">{s}</code>;
const NUMBERS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const count = (n: number) => NUMBERS[n] ?? String(n);

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="page-section step" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  );
}

/* Every custom property the theme stylesheet declares, grouped by its first
   word after the prefix, so the reference cannot list one core does not ship.
   A word with fewer than four goes with the others like it. */
function themeProperties(): { total: number; groups: [string, string[]][] } {
  const css = readFileSync(join(process.cwd(), 'node_modules/@prismata/core/assets/prismata-theme.css'), 'utf8');
  const names = [...new Set([...css.matchAll(/(--pr-[a-z0-9-]+)\s*:/g)].map((m) => m[1]!))].sort();
  const words = new Map<string, string[]>();
  for (const n of names) {
    const key = n.split('-')[3] ?? 'other';
    words.set(key, [...(words.get(key) ?? []), n]);
  }
  const all = [...words.entries()];
  const large = all.filter(([, l]) => l.length >= 4).sort((a, b) => a[0].localeCompare(b[0]));
  return { total: names.length, groups: [...large, ['others', all.filter(([, l]) => l.length < 4).flatMap(([, l]) => l)]] };
}

/* ---------------------------------------------------------------- theming */
const range = (key: string) => `${RANGES[key]![0]} to ${RANGES[key]![1]}`;
const choice = (key: string) => CHOICES[key]!.join(' | ');
const span = (names: string[]) => `${names[0]} … ${names[names.length - 1]}`;
const was = (key: string) => String(core.default[key]);

/* Prop, values, default, what it changes. The values are core's where core
   publishes them; the rest are the provider's own types. */
const AXES: [string, string, string, ReactNode][] = [
  ['palette', span(Object.keys(core.palettes)), was('palette'), <>Every colour, in both modes. Also takes a palette made by {c('generatePalette')}.</>],
  ['mode', choice('mode'), was('mode'), 'Light, dark, or the reader’s own setting.'],
  ['overlay', span(CHOICES['overlay']!), was('overlay'), 'What sits between a dialog and the page.'],
  ['atmosphere', range('atmosphere'), was('atmosphere'), 'How much of the palette colours the page.'],
  ['atmosphereStyle', 'aurora | horizon | spotlight | mesh | still', 'aurora', 'Where the page’s light falls.'],
  ['density', choice('density'), was('density'), 'The room between parts. Never the size of a target.'],
  ['radius', range('radius'), was('radius'), 'The corners of cards and panels, in pixels. Buttons stay pills.'],
  ['elevation', range('elevation'), was('elevation'), 'The strength of shadows, as a percentage.'],
  ['translucency', range('translucency'), was('translucency'), 'Frost’s tint, as a percentage. Frost adds ten points to it.'],
  ['effects', 'full | opaque', 'full', 'Opaque draws every material solid.'],
  ['font', choice('font'), was('font'), 'Prismata’s own typeface, or the operating system’s.'],
  ['motionSpeed', range('motionSpeed'), was('motionSpeed'), 'How fast everything plays. 2 is twice the speed.'],
  ['reduceMotion', 'boolean', was('reduceMotion'), 'Stops movement and keeps every change of state.'],
  ['direction', 'ltr | rtl', 'ltr', <>Which way the page reads. A {c('locale')} wins over it.</>],
  ['fidelity', 'baseline | full | lite | auto', 'baseline', <>How much of the graphics card materials may use. Needs {c('@prismata/core/fidelity')} imported.</>],
];

function Theming() {
  const { total, groups } = themeProperties();
  return (
    <>
      <p className="lead">One provider sets the palette, the mode and every other choice for what it wraps.</p>

      <Section id="palettes" title="Palettes">
        <p>{count(Object.keys(core.palettes).length)}, each drawn for light and for dark. Every pair of text and ground in them is tested.</p>
        <PaletteScenes />
      </Section>

      <Section id="overlays" title="Overlays">
        <p>What a dialog draws over the page behind it. Glimmer is the default, and each has an opaque form for people who ask for less transparency.</p>
        <OverlayScenes />
      </Section>

      <Section id="axes" title="Every choice">
        <p>Each is a prop of {c('PrismataProvider')}. A number outside its range is brought back inside it.</p>
        <TablePanel label="Every choice">
          <thead><tr><th scope="col">Prop</th><th scope="col">Values</th><th scope="col">Default</th><th scope="col">What it changes</th></tr></thead>
          <tbody>
            {AXES.map(([prop, values, initial, what]) => (
              <tr key={prop}><th scope="row"><code>{prop}</code></th><td className="type"><code>{values}</code></td><td className="type"><code>{initial}</code></td><td>{what}</td></tr>
            ))}
          </tbody>
        </TablePanel>
      </Section>

      <Section id="provider" title="Part of a page">
        <p>A second provider themes what is inside it, and keeps every choice it doesn’t set. This is how a dark region sits in a light page.</p>
        <Code filename="app/providers.tsx" subject="the providers" source={`'use client';
import { PrismataProvider } from '@prismata/react';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PrismataProvider palette="prism" mode="system">
      {children}
      <PrismataProvider mode="dark" as="section">
        {/* This region is dark whatever the page is. */}
      </PrismataProvider>
    </PrismataProvider>
  );
}`} />
        <p>A component reads the choices with {c('usePrismataTheme()')}, which throws outside a provider. {c('useOptionalPrismataTheme()')} returns {c('null')} there. The mode it reads is always light or dark, never system.</p>
        <p>If your page saves a reader’s mode, restore it in a small script before the first paint, so a dark page never flashes light.</p>
      </Section>

      <Section id="brand" title="Your brand">
        <p>{c('generatePalette')} makes both modes from one colour. If a pair of colours can’t be read, it throws an error and returns nothing.</p>
        <Code filename="theme.tsx" subject="the brand palette" source={`import { PrismataProvider, generatePalette } from '@prismata/react';

const brand = generatePalette({
  name: 'Lagoon',
  seed: '#00C2A8',
  companion: '#3D45E5',
  tint: 0.4,
});

<PrismataProvider palette={brand} atmosphereStyle="horizon">…</PrismataProvider>`} />
      </Section>

      <Section id="tokens" title="Tokens">
        <p>The theme is {total} custom properties. Use them in your own styles and your parts follow every choice above. Read them, and don’t redefine them.</p>
        <div className="token-list">
          <Accordion
            headingLevel={3} allowsMultipleExpanded
            items={groups.map(([group, names]) => ({
              id: group,
              title: `${group.charAt(0).toUpperCase()}${group.slice(1)} (${names.length})`,
              children: <ul className="link-run">{names.map((n) => <li key={n}><code>{n}</code></li>)}</ul>,
            }))}
          />
        </div>
      </Section>
    </>
  );
}

/* -------------------------------------------------------------- materials */
function Scenes({ ids }: { ids: MaterialId[] }) {
  return (
    <ul className="tiles guide-tiles">
      {MATERIALS.filter((m) => ids.includes(m.id)).map((m) => (
        <li key={m.id} className="tile pr-frost">
          <MaterialScene id={m.id} />
          <h3><NextLink href={`/surfaces/${m.id}`} className="tile-link">{m.name}</NextLink></h3>
          <p>{m.line}</p>
        </li>
      ))}
    </ul>
  );
}

const { stacking } = vocabulary as unknown as { stacking: { allowed: [string, string][]; conditional: { pair: [string, string] }[] } };
/* What a material may sit on, in core's own words. */
const sitsOn = (name: string) => [
  ...stacking.allowed.filter(([top]) => top === name).map(([, under]) => under),
  ...stacking.conditional.filter((r) => r.pair[0] === name).map((r) => `${r.pair[1]} when it is the frame`),
].join(', or ') + '.';

function Materials() {
  return (
    <>
      <p className="lead">Everything you see is one of five materials. What each one is for tells you which to choose.</p>

      <Section id="stack" title="Plastic, Frost and Resin">
        <p>These three stack, from back to front. There is one Plastic to a page. Frost holds what you’re working on. Resin is the clear layer on top, for what you press.</p>
        <Scenes ids={['plastic', 'frost', 'resin']} />
      </Section>

      <Section id="fills" title="Haze and Stone">
        <p>These two are backings, so that words stay easy to read. Haze goes behind anything read or typed. Stone goes behind a short label. Both have a soft edge, so keep text at least 12px in from it.</p>
        <Scenes ids={['haze', 'stone']} />
      </Section>

      <Section id="what-sits-on-what" title="What sits on what">
        <p>Haze and Stone never sit straight on Plastic. Give them a Frost or Resin frame.</p>
        <TablePanel label="What sits on what">
          <thead><tr><th scope="col">Material</th><th scope="col">Sits on</th></tr></thead>
          <tbody>
            <tr><th scope="row">Plastic</th><td>Nothing. It is the ground.</td></tr>
            {['Frost', 'Resin', 'Haze', 'Stone'].map((m) => <tr key={m}><th scope="row">{m}</th><td>{sitsOn(m)}</td></tr>)}
          </tbody>
        </TablePanel>
        <p>A Resin panel inside another Resin panel loses its glass. The buttons on it keep theirs.</p>
      </Section>

      <Section id="choosing" title="Choosing one for your own component">
        <ol>
          <li>If it holds a task, or comes and goes, use Frost, with Haze inside for what is read or typed.</li>
          <li>If someone presses it, use Resin.</li>
          <li>If it is a short label over a picture, use Stone.</li>
          <li>If it is the page itself, that is Plastic, and you already have one.</li>
        </ol>
        <p>Each surface has a class. Copy it from <NextLink href="/surfaces">Surfaces</NextLink>, and leave its values out of your own CSS.</p>
      </Section>

      <Section id="overlays" title="Overlays">
        <p>An overlay sits between a dialog and the page. There are {count(CHOICES['overlay']!.length).toLowerCase()}, each made from one of the materials. See them in <NextLink href="/guides/theming#overlays">Theming</NextLink>.</p>
      </Section>

      <Section id="fallbacks" title="With less transparency">
        <p>Every material has a solid form with a stronger border. It appears when a reader asks for less transparency, when you set {c('effects="opaque"')}, and when a browser can’t blur what is behind.</p>
        <p>In forced colours, the reader’s own system colours replace the palette, and a selected part gets an outline in place of a fill. The layout stays the same in all of these.</p>
      </Section>
    </>
  );
}

/* ---------------------------------------------------------- accessibility */
function Accessibility() {
  return (
    <>
      <p className="lead">Prismata builds its components to WCAG 2.2 AA. You still test your own product.</p>

      <Section id="focus" title="Focus rings are for the keyboard">
        <p>A ring appears when someone moves with the keyboard, and when your code moves focus for them. A click or a tap never shows one, even if your code moves focus afterwards.</p>
        <p>Use {c(':focus-visible')} on your own elements, not {c(':focus')} or {c(':focus-within')}. The ring is a 2px line, 3px away, with a soft halo around it.</p>
        <DemoFrame id="guide-focus" title="Press Tab in here, then click" source={demoSource('focus-trap/Panel.tsx')} filename="Panel.tsx" minHeight={200}>
          <ServerDemo file="focus-trap/Panel.tsx" />
        </DemoFrame>
      </Section>

      <Section id="react-aria" title="What you get">
        <p>React Aria gives every component its roles, its keys, its labels and its focus handling. Each component’s page lists its own. Prismata adds:</p>
        <ul>
          <li>Contrast tested in every palette, light and dark, over its glass too.</li>
          <li>A second sign beside colour: weight for what is selected, a mark and words for an error.</li>
          <li>Targets of at least 44 by 44 pixels, compact density included.</li>
          <li>Forms for reduced motion, reduced transparency and forced colours.</li>
          <li>Right-to-left layout, with nothing extra to load.</li>
        </ul>
      </Section>

      <Section id="announcements" title="Announce only what is missing">
        <p>An announcement talks over what the reader was doing. Prismata makes one only for what they would otherwise miss, and makes it once. A copy button says the copy worked. A form that fails moves focus to its list of errors, and doesn’t raise an alert as well.</p>
        <p>Before you add your own, ask whether the change can already be reached from where focus is. If it can, stay quiet.</p>
      </Section>

      <Section id="motion" title="Reduced motion">
        <p>It takes the movement away and keeps the change. A menu still opens. A loading ring stays whole and still until the work is done. The <NextLink href="/guides/motion">Motion guide</NextLink> says what each movement does instead.</p>
      </Section>

      <Section id="testing" title="What you still test">
        <p>Our checks cover the parts, not your product. Before a release, go through your main tasks:</p>
        <ul>
          <li>with the keyboard alone: <Kbd>Tab</Kbd>, <Kbd>Shift</Kbd> <Kbd>Tab</Kbd> and <Kbd>Esc</Kbd></li>
          <li>with a screen reader</li>
          <li>at 200% zoom, and on a phone</li>
          <li>in light and dark, with reduced transparency on</li>
        </ul>
      </Section>
    </>
  );
}

/* ------------------------------------------------------------------ forms */
function Forms() {
  return (
    <>
      <p className="lead">Fields look after their own labels and errors. A form adds your rules and the server’s answer.</p>

      <Section id="fields" title="A form">
        <p>Leave a field empty, or type two different addresses, then press the button.</p>
        <DemoFrame id="guide-form" title="A sign-up form" source={demoSource('guides/SignUp.tsx')} filename="SignUp.tsx" minHeight={420} codeLines={12}>
          <ServerDemo file="guides/SignUp.tsx" />
        </DemoFrame>
        <ul>
          <li>Give every field a {c('label')}. A placeholder isn’t one.</li>
          <li>Give it a {c('name')} too. Without one it isn’t sent, and an error has nowhere to go.</li>
          <li>{c('description')} is help under the field. {c('errorMessage')} takes its place and marks the field invalid.</li>
          <li>For a control Prismata doesn’t have, wrap it in <NextLink href="/components/form-field">Form field</NextLink>.</li>
        </ul>
      </Section>

      <Section id="validation" title="Rules, and the server’s answer">
        <p>The browser checks first, from {c('isRequired')}, {c('minLength')} and {c('pattern')}. Then {c('usePrismataForm')} runs your schema, from Zod, Valibot, ArkType or anything else that follows Standard Schema. The server has the last word: {c('onError')} turns its answer into errors on the fields.</p>
        <Code filename="SignUp.tsx" subject="the form with a schema" source={`'use client';
import { z } from 'zod';
import { Button, Form, TextInput, usePrismataForm } from '@prismata/react';

const schema = z.object({ email: z.string().email('Enter an email address') });

export function SignUp({ mutation }) {
  const { formProps, formErrors, isSubmitting } = usePrismataForm({
    schema,
    mutation,
    onError: (e) => (e.status === 422 ? e.fields : undefined),
  });
  return (
    <Form form={formProps} formErrors={formErrors}>
      <TextInput name="email" type="email" label="Email" isRequired />
      <Button type="submit" variant="primary" isPending={isSubmitting}>Sign up</Button>
    </Form>
  );
}`} />
        <p>An error that {c('onError')} doesn’t place goes to the top of the form, and is announced. Editing a field clears the server’s error on it.</p>
      </Section>

      <Section id="submission" title="While it is sending">
        <p>{c('mutation')} is anything with a {c('mutateAsync')}, which a TanStack Query mutation already has. A second press while one is on its way does nothing. The form carries its state as {c('data-pr-submission')}: {c('idle')}, {c('submitting')}, {c('succeeded')} or {c('failed')}.</p>
        <p>In a long form, put {c('ErrorSummary')} at the top. When a submit fails it takes focus, says how many problems there are, and links to each field.</p>
      </Section>
    </>
  );
}

/* ------------------------------------------------------- server rendering */
function Ssr() {
  return (
    <>
      <p className="lead">Every component renders to HTML on the server, then wakes up in the browser.</p>

      <Section id="app-router" title="Next.js and the App Router">
        <p>Keep the provider in a small {c("'use client'")} file, and use it in your root layout. Server components inside it stay server components. This site is built that way, and exported as plain files.</p>
        <Code filename="app/providers.tsx" subject="the provider" source={`'use client';
import { PrismataProvider } from '@prismata/react';

export function Providers({ children }: { children: React.ReactNode }) {
  return <PrismataProvider palette="prism" mode="system">{children}</PrismataProvider>;
}`} />
      </Section>

      <Section id="order" title="The order of the styles">
        <p>Import these once, before your own. In another order, rules lose to the ones they were written to replace. If you use {c('fidelity')}, add {c('@prismata/core/fidelity')} after the second.</p>
        <Code filename="app/layout.tsx" subject="the style imports" source={`import '@prismata/core/theme';
import '@prismata/core/css';
import '@prismata/react/styles.css';`} />
        <p>To bundle for a server without a framework, see <NextLink href="/getting-started#frameworks">Installation</NextLink>.</p>
      </Section>

      <Section id="providers" title="Parts that need a browser">
        <p>{c('NoSsr')} waits for the browser, for the few things that can’t render without one: a canvas, a measurement, a script that needs {c('window')}. Give it a {c('fallback')} the size of the real thing, or the page moves when it arrives.</p>
        <Code filename="Chart.tsx" subject="the chart" source={`import { AspectRatio, NoSsr, Skeleton } from '@prismata/react';

<AspectRatio ratio={16 / 9}>
  <NoSsr fallback={<Skeleton />}>
    <LiveChart />
  </NoSsr>
</AspectRatio>`} />
        <p>You don’t need {c('SSRProvider')}. It is there for people who look for it, and does nothing on React 18 or later.</p>
      </Section>
    </>
  );
}

export const WRITTEN_GUIDES: Record<string, { description: string; render: () => ReactNode }> = {
  theming: { description: 'The palettes, the overlays, every choice the provider takes, and the custom properties core publishes.', render: Theming },
  materials: { description: 'Plastic, Frost, Resin, Haze and Stone: what each is for, and what sits on what.', render: Materials },
  accessibility: { description: 'Focus rings, what every component gives you, announcements, and what you still test.', render: Accessibility },
  forms: { description: 'Labels, rules, the server’s answer and sending, with usePrismataForm.', render: Forms },
  ssr: { description: 'The App Router, the order of the styles, and parts that need a browser.', render: Ssr },
};
