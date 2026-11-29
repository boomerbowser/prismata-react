/* The written guides other than Motion.
 *
 * Each one restates nothing core publishes as a value: the palettes, the
 * defaults, the ranges and the custom properties below are read from the
 * installed @prismata/core at build time, and every behaviour described is the
 * library's own, checked against its source (src/theme, src/form,
 * src/components/SSRProvider, NoSsr). Server only. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactNode } from 'react';
import NextLink from 'next/link';
import { Kbd, Prose } from '@prismata/react';
import flat from '@prismata/core/flat';
import { Code } from '../_site/Code';

interface Flat {
  default: Record<string, string | number | boolean>;
  palettes: Record<string, { name: string; description: string; seed: string; companion: string; glow: string }>;
}
const core = flat as unknown as Flat;

/* Every custom property the theme stylesheet declares, grouped by its first
   word after the prefix, so the reference cannot list one core does not ship. */
function themeProperties(): [string, string[]][] {
  const css = readFileSync(join(process.cwd(), 'node_modules/@prismata/core/assets/prismata-theme.css'), 'utf8');
  const names = [...new Set([...css.matchAll(/(--pr-[a-z0-9-]+)\s*:/g)].map((m) => m[1]!))].sort();
  const groups = new Map<string, string[]>();
  for (const n of names) {
    const key = n.split('-')[3] ?? 'other';
    groups.set(key, [...(groups.get(key) ?? []), n]);
  }
  return [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
}

const c = (s: string) => <code className="inline">{s}</code>;

function Theming() {
  const groups = themeProperties();
  const total = groups.reduce((n, [, l]) => n + l.length, 0);
  return (
    <>
      <p className="lead">One provider sets the palette, mode and every other axis for the part of the page inside it. Components read the result as CSS custom properties, so a theme change is a style change, never a re-render of every component.</p>

      <h2 id="provider">The provider and its scope</h2>
      <Prose>
        <p>{c('PrismataProvider')} renders one element, a {c('div')} unless {c('as')} says otherwise, and writes the theme onto it. Everything inside inherits it. A dark region inside a light page needs only a second provider around that region.</p>
        <p>A nested provider inherits what it does not set. {c('usePrismataTheme()')} returns the resolved values and throws outside a provider; {c('useOptionalPrismataTheme()')} returns {c('null')} instead.</p>
      </Prose>
      <Code language="tsx" filename="app/providers.tsx" source={`'use client';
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

      <h2 id="palettes">The six palettes</h2>
      <Prose>
        <p>A palette is a seed, a companion and a glow, each with a light and a dark form whose text pairs are contrast-checked by core. Status colours (success, attention, danger, info) belong to no palette, so an error means the same thing in all of them.</p>
      </Prose>
      <div className="table-shell pr-haze pr-scroll-frost pr-scroll-x" role="region" aria-label="Palettes" tabIndex={0}>
        <table className="props-table ref-table">
          <thead><tr><th scope="col">Palette</th><th scope="col">Value</th><th scope="col">Character</th><th scope="col">Seed, companion, glow</th></tr></thead>
          <tbody>
            {Object.entries(core.palettes).map(([id, p]) => (
              <tr key={id}>
                <th scope="row">{p.name}{id === core.default['palette'] ? ' (default)' : ''}</th>
                <td>{c(`'${id}'`)}</td>
                <td>{p.description}</td>
                <td><span className="swatch-row">{[p.seed, p.companion, p.glow].map((hex) => (
                  <span key={hex} className="swatch-chip"><span className="swatch-dot" style={{ background: hex }} aria-hidden="true" />{c(hex)}</span>
                ))}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="modes">Light, dark and system</h2>
      <Prose>
        <p>{c('mode')} takes {c("'light'")}, {c("'dark'")} or {c("'system'")}. System follows {c('prefers-color-scheme')} and changes when the reader's setting does. The resolved mode a component reads is always light or dark, because a component asking whether it is dark needs an answer.</p>
        <p>A static or server-rendered page that restores a saved mode should do it before first paint, from a small blocking script, so a dark reader never sees a light flash.</p>
      </Prose>

      <h2 id="brand">A palette from your brand</h2>
      <Prose>
        <p>{c('generatePalette')} builds both modes from any seed colour, adds a tested secondary action pair, and throws rather than return a palette that fails a contrast floor. Pass the result as {c('palette')}.</p>
      </Prose>
      <Code language="tsx" filename="theme.ts" source={`import { PrismataProvider, generatePalette } from '@prismata/react';

const brand = generatePalette({ seed: '#00C2A8', companion: '#3D45E5', tint: 0.4, name: 'Lagoon' });

<PrismataProvider palette={brand} atmosphereStyle="horizon">…</PrismataProvider>`} />

      <h2 id="axes">Every axis and its default</h2>
      <Prose>
        <p>The defaults are core's recommended starting point. A value outside core's range is clamped, because a product that lets a preference drift outside it is no longer rendering Prismata.</p>
      </Prose>
      <div className="table-shell pr-haze pr-scroll-frost pr-scroll-x" role="region" aria-label="Theme axes" tabIndex={0}>
        <table className="props-table ref-table">
          <thead><tr><th scope="col">Prop</th><th scope="col">Default</th><th scope="col">What it sets</th></tr></thead>
          <tbody>
            {AXES.map(([prop, key, what]) => (
              <tr key={prop}><th scope="row">{c(prop)}</th><td>{key ? c(String(core.default[key])) : '–'}</td><td>{what}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="tokens">Token reference</h2>
      <Prose>
        <p>The theme stylesheet declares {total} custom properties, listed here from the installed {c('@prismata/core/theme')}. Use them in your own styles, so your components follow every axis above. Read values, never redefine them: the site and the library define no tokens of their own.</p>
      </Prose>
      <dl className="token-groups">
        {groups.map(([group, names]) => (
          <div key={group} className="token-group">
            <dt>{group} <span className="muted">({names.length})</span></dt>
            <dd>{names.map((n) => <code key={n} className="inline">{n}</code>)}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

const AXES: [string, string | null, ReactNode][] = [
  ['palette', 'palette', 'One of the six palettes, or a generated one.'],
  ['mode', 'mode', 'Light, dark or system.'],
  ['atmosphereStyle', null, <>Where Plastic’s light falls: {c('aurora')} (the approved recipe), {c('horizon')}, {c('spotlight')}, {c('mesh')} or {c('still')}.</>],
  ['atmosphere', 'atmosphere', 'Percentage of contextual colour in Plastic, 15 to 90.'],
  ['translucency', 'translucency', 'Frost’s base tint, 35 to 85. Frost adds ten points to it.'],
  ['elevation', 'elevation', 'Shadow scale, 60 to 150 percent.'],
  ['radius', 'radius', 'Content corner radius in pixels, 14 to 28. Actions stay pills.'],
  ['density', 'density', <>{c('compact')} tightens spacing. Targets stay 44px.</>],
  ['font', 'font', <>{c('manrope')}, Prismata’s own face, or {c('system')}, the operating system’s.</>],
  ['direction', null, <>{c('ltr')} or {c('rtl')}. A {c('locale')} prop wins over it.</>],
  ['effects', null, <>{c('full')}, or {c('opaque')} for flat fills with no diffusion.</>],
  ['motionSpeed', 'motionSpeed', 'Playback multiplier, 0.25 to 2. Durations are divided by it and capped at five seconds.'],
  ['reduceMotion', 'reduceMotion', 'Removes movement and keeps every state change.'],
  ['fidelity', null, <>{c('baseline')} (the default), {c('full')}, {c('lite')} or {c('auto')}. Needs {c('@prismata/core/fidelity')} imported.</>],
];

function Materials() {
  return (
    <>
      <p className="lead">Prismata’s depth comes from six materials. Three of them stack from back to front, Plastic, Frost and Resin, and that order is the system’s defining rule.</p>

      <h2 id="stack">Plastic, Frost, Resin</h2>
      <Prose>
        <p><strong>Plastic</strong> is the foundation: an opaque ground with bounded product colour and no blur. There is one per scene. <strong>Frost</strong> is the intermediate layer, a diffused, tinted pane for task frames, panels and transient overlays. <strong>Resin</strong> is the top: a clear, rimmed control plane with the strongest floating shadow, for one clustered set of navigation or controls.</p>
        <p>Something higher in the stack never sits behind something lower, and Resin never contains Resin. When two Resin layers would meet, the fix is always the upper one, which becomes a lower material.</p>
      </Prose>

      <h2 id="fills">Haze, Stone and Mirage</h2>
      <Prose>
        <p>The other three are fills within the stack, not layers of it. <strong>Haze</strong> is a reading well: an 80% fill with a feathered edge, for text, lists, forms and decisions. <strong>Stone</strong> protects a short label laid over Resin. <strong>Mirage</strong> diffuses and darkens the scene behind a blocking dialog.</p>
      </Prose>

      <h2 id="choosing">Choosing a surface for a new component</h2>
      <Prose>
        <ol>
          <li>Is it the page or window itself? Plastic, and you are probably not building it.</li>
          <li>Is it a frame that holds a task, or a panel that comes and goes? Frost, with Haze wells for anything read or typed.</li>
          <li>Is it a control a reader presses, in the one floating cluster of the view? Resin.</li>
          <li>Is it text that has to stay legible over a translucent surface? Haze, or Stone for a short label.</li>
        </ol>
        <p>Every surface has a class, its recipe and its fallbacks on its own page. Start from <NextLink href="/surfaces">Surfaces</NextLink> and copy the class; do not restate a recipe’s values in your own CSS.</p>
      </Prose>

      <h2 id="fallbacks">Reduced transparency and forced colours</h2>
      <Prose>
        <p>Each material has an opaque form. It applies when the reader asks for reduced transparency, when a product sets {c('effects="opaque"')}, and when the browser has no backdrop filter. Every blur becomes a solid surface with a stronger border, because translucency was carrying some of the edge. Contrast is checked again in that mode.</p>
        <p>Under forced colours the reader’s system colours replace the palette. Selection is drawn as an outline rather than a fill, because the browser paints a backplate behind text that would cover a fill. Fidelity tiers also resolve to baseline in all of these cases.</p>
        <p>None of these is a lesser product. The geometry and the hierarchy stay; only the optics go.</p>
      </Prose>
    </>
  );
}

function Accessibility() {
  return (
    <>
      <p className="lead">Prismata holds its components to WCAG 2.2 AA as an engineering baseline. The library covers the parts a component can own; a product still tests its own journeys.</p>

      <h2 id="focus">Focus rings for the keyboard only</h2>
      <Prose>
        <p>A focus ring appears when focus arrives by keyboard or by script, never on a mouse press or a tap. Components follow React Aria’s {c('data-focus-visible')}; your own elements should use {c(':focus-visible')}, never {c(':focus')} alone or {c(':focus-within')}. The ring is a 2px outline at a 3px offset, so it does not rely on colour.</p>
      </Prose>

      <h2 id="react-aria">What React Aria provides, and what Prismata adds</h2>
      <Prose>
        <p>Every interactive component is built on React Aria. That gives the roles, the keyboard behaviour, focus management in overlays, labelling and description wiring, and locale-aware formatting. Each component page lists its own keys and roles.</p>
        <p>Prismata adds what is about appearance and comfort:</p>
        <ul>
          <li>Contrast checked for every palette in both modes, including text over its translucent materials.</li>
          <li>A second signal beside colour for every state: weight for selection, a mark and text for errors, a dot for the current page.</li>
          <li>44 by 44 pixel targets on every control, including compact density.</li>
          <li>The reduced-motion, reduced-transparency, opaque and forced-colours forms of every surface and recipe.</li>
          <li>Right-to-left layout from logical properties, with no second stylesheet.</li>
        </ul>
      </Prose>

      <h2 id="announcements">Announcements: only what is missing</h2>
      <Prose>
        <p>A live region speaks over whatever the reader was doing. Prismata announces only what a reader who cannot see the screen would otherwise not learn, and says it once. A copy button confirms the copy; a failed form submission moves focus to its error summary, which is read once, rather than also raising an alert.</p>
        <p>When you add one of your own, ask whether the change is already reachable from where focus is. If it is, do not announce it.</p>
      </Prose>

      <h2 id="motion">Motion and reduced motion</h2>
      <Prose>
        <p>Reduced motion removes movement and keeps every state change. A menu that opens still opens. The three continuous indicators keep their whole track, static, while work is pending. See the <NextLink href="/guides/motion">Motion guide</NextLink>.</p>
      </Prose>

      <h2 id="testing">What you still test</h2>
      <Prose>
        <p>Automated checks, the library’s included, are evidence about parts, not a certificate for a product. Before release, walk your main journeys with the keyboard (<Kbd>Tab</Kbd>, <Kbd>Shift</Kbd> <Kbd>Tab</Kbd>, <Kbd>Esc</Kbd>), a screen reader, 200% zoom and a phone, in both modes and with reduced transparency on.</p>
      </Prose>
    </>
  );
}

function Forms() {
  return (
    <>
      <p className="lead">Every Prismata field binds its own label, description and error. A form adds a schema, a submission state and a place for the server’s answer, with no form library of its own.</p>

      <h2 id="fields">Fields, labels and help text</h2>
      <Prose>
        <p>Every field takes a visible {c('label')}; a placeholder is never the label. {c('description')} is guidance under the field, and {c('errorMessage')} replaces it when there is one. Supplying an error marks the field invalid, so the two cannot disagree. Give every field a {c('name')}: without it the field is not submitted, and a server’s error has nothing to land on.</p>
        <p>For a control the library does not ship, wrap it in {c('FormField')}, which gives it the same label, description, invalid and required wiring.</p>
      </Prose>

      <h2 id="validation">Validation on the client and from the server</h2>
      <Prose>
        <p>{c('usePrismataForm')} runs any Standard Schema validator (Zod, Valibot or ArkType, none of them a dependency) over the submitted values. The browser still checks shape first, from the fields’ own {c('isRequired')}, {c('minLength')} and {c('pattern')}, so the schema does not restate them. The browser checks shape, the schema checks meaning, the server checks truth.</p>
        <p>{c('onError')} turns what the server threw into field errors, so a rejected email looks the same as one a client rule caught. Anything it does not claim stays a form-level error, which {c('Form')} shows at the top and announces. Editing a field clears its server error.</p>
      </Prose>
      <Code language="tsx" filename="SignUp.tsx" source={`'use client';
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
      <Button type="submit" variant="primary" isDisabled={isSubmitting}>Sign up</Button>
    </Form>
  );
}`} />

      <h2 id="submission">Submission states</h2>
      <Prose>
        <p>The hook tracks {c('idle')}, {c('submitting')}, {c('succeeded')} and {c('failed')}, and publishes the state on the form as {c('data-pr-submission')}, so the stylesheet dresses a saving form without wiring. A second submit while one is in flight is ignored. {c('mutation')} takes anything with a {c('mutateAsync')}, which a TanStack Query mutation already is.</p>
        <p>For a long form, put {c('ErrorSummary')} at the top. After a failed submit it takes focus, its heading says how many problems there are, and each entry links to its field.</p>
      </Prose>
    </>
  );
}

function Ssr() {
  return (
    <>
      <p className="lead">Prismata React renders on the server. Its components are client components that render to HTML first and hydrate without a mismatch.</p>

      <h2 id="providers">SSRProvider and NoSsr</h2>
      <Prose>
        <p>{c('SSRProvider')} is exported for anyone who looks for it, and does nothing on React 18 or later: React’s {c('useId')} already matches ids across server and client, and every id in the library comes from it. Mounting it is harmless; leaving it out is correct.</p>
        <p>{c('NoSsr')} defers its children to the client, for the few things that cannot render on a server: a canvas, a viewport measurement, a widget that touches {c('window')} on import. Give it a {c('fallback')} of real content or a skeleton of the final size. A {c('null')} fallback leaves a hole, which on a slow connection is all the reader gets, and a fallback of the wrong size moves the page when it resolves.</p>
      </Prose>
      <Code language="tsx" filename="Chart.tsx" source={`import { AspectRatio, NoSsr, Skeleton } from '@prismata/react';

<AspectRatio ratio={16 / 9}>
  <NoSsr fallback={<Skeleton />}>
    <LiveChart />
  </NoSsr>
</AspectRatio>`} />

      <h2 id="app-router">The App Router</h2>
      <Prose>
        <p>The provider is a client component, so keep it in a small {c("'use client'")} file and render it from the root layout. Server components above and below it stay server components: children passed through a client component are not made client by it. Streamed segments render inside the provider’s scope like any other child.</p>
        <p>This site is a static export of exactly that arrangement. Every page is rendered at build time and hydrates in the browser.</p>
      </Prose>

      <h2 id="order">Stylesheet order</h2>
      <Prose>
        <p>Import three stylesheets once, in this order, before any of your own: core’s theme, core’s components, then the library’s. With fidelity tiers, add {c('@prismata/core/fidelity')} beside the second. Out of order, a later rule loses to an earlier one it was written to override. Without them, Prismata’s buttons render with the browser’s default appearance, because core paints {c('<button>')} by element.</p>
      </Prose>
      <Code language="tsx" filename="app/layout.tsx" source={`import '@prismata/core/theme';
import '@prismata/core/css';
import '@prismata/react/styles.css';`} />
      <Prose>
        <p>A server bundle outside a framework leaves the stylesheets out (they belong to the page); see <NextLink href="/getting-started">Installation</NextLink> for the esbuild command.</p>
      </Prose>
    </>
  );
}

export const WRITTEN_GUIDES: Record<string, { description: string; render: () => ReactNode }> = {
  theming: { description: 'PrismataProvider and its scope, the six palettes, every axis with its default, and the custom properties core publishes.', render: Theming },
  materials: { description: 'Plastic, Frost and Resin, the fills between them, choosing a surface, and the opaque and forced-colours forms.', render: Materials },
  accessibility: { description: 'Keyboard-only focus rings, what React Aria provides and what Prismata adds, announcements, and what a product still tests.', render: Accessibility },
  forms: { description: 'Labels and help text, schema and server validation, and submission states, with usePrismataForm.', render: Forms },
  ssr: { description: 'SSRProvider and NoSsr, the App Router, and stylesheet order.', render: Ssr },
};
