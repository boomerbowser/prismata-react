/* Installation. One page with a tab per framework rather than six near-copies,
 * because the only thing that differs between frameworks is where the three
 * stylesheet imports and the provider go.
 *
 * The package, import order, provider and the esbuild command are the
 * library README's own. The per-framework file placement is a draft for the
 * development team to confirm against each framework's current template. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { Alert, Prose, Tabs } from '@prismata/react';
import reactPackage from '@prismata/react/package.json';
import { coreVersion } from '../../lib/site';
import { Code } from '../_site/Code';

export const metadata: Metadata = { title: 'Installation' };

const VERSION = (reactPackage as { version: string }).version;

const INSTALL = `npm install @prismata/react@alpha @prismata/core`;
const STYLES = `import '@prismata/core/theme';
import '@prismata/core/css';
import '@prismata/react/styles.css';`;

const FRAMEWORKS = [
  { id: 'next', label: 'Next.js', file: 'app/providers.tsx', note: 'App Router. The provider is a client component; the layout imports the stylesheets and wraps children in it.', code: `'use client';
${STYLES}
import { PrismataProvider } from '@prismata/react';

export function Providers({ children }: { children: React.ReactNode }) {
  return <PrismataProvider palette="prism" mode="system">{children}</PrismataProvider>;
}

// app/layout.tsx: <body><Providers>{children}</Providers></body>` },
  { id: 'tanstack', label: 'TanStack Start', file: 'src/routes/__root.tsx', note: 'Wrap the root route’s outlet.', code: `${STYLES}
import { Outlet, createRootRoute } from '@tanstack/react-router';
import { PrismataProvider } from '@prismata/react';

export const Route = createRootRoute({
  component: () => (
    <PrismataProvider palette="prism" mode="system"><Outlet /></PrismataProvider>
  ),
});` },
  { id: 'react-router', label: 'React Router', file: 'app/root.tsx', note: 'Framework mode. Wrap the root Outlet.', code: `${STYLES}
import { Outlet } from 'react-router';
import { PrismataProvider } from '@prismata/react';

export default function App() {
  return <PrismataProvider palette="prism" mode="system"><Outlet /></PrismataProvider>;
}` },
  { id: 'gatsby', label: 'Gatsby', file: 'gatsby-browser.tsx and gatsby-ssr.tsx', note: 'Both files export the same wrapRootElement.', code: `${STYLES}
import { PrismataProvider } from '@prismata/react';

export const wrapRootElement = ({ element }) => (
  <PrismataProvider palette="prism" mode="system">{element}</PrismataProvider>
);` },
  { id: 'redwood', label: 'Redwood', file: 'web/src/App.tsx', note: 'Inside RedwoodProvider, around the Routes.', code: `${STYLES}
import { PrismataProvider } from '@prismata/react';

const App = ({ children }) => (
  <RedwoodProvider>
    <PrismataProvider palette="prism" mode="system">{children}</PrismataProvider>
  </RedwoodProvider>
);` },
  { id: 'bundler', label: 'No framework', file: 'server.jsx', note: 'The package is published for a bundler. Plain Node ESM refuses it, because it imports Prismata’s JSON without an import attribute; any bundler inlines it. The stylesheets belong to the page, so a server bundle leaves them out.', code: `esbuild server.jsx --bundle --platform=node --format=esm --jsx=automatic \\
  --loader:.css=empty --outfile=server.mjs` },
];

export default function Installation() {
  return (
    <article className="page">
      <h1 className="page-title">Installation</h1>
      <p className="lead">Install the library and Prismata core, import three stylesheets in order, and wrap your app, or any part of it, in one provider.</p>

      <Alert status="info" title={`Prismata React ${VERSION} is an alpha`}>
        Its API can change between alphas without notice. It depends on <code className="inline">@prismata/core</code> {coreVersion} and follows each new core release.
      </Alert>

      <Prose><h2 id="install">1. Install</h2></Prose>
      <Code source={INSTALL} language="sh" filename="Terminal" />

      <Prose>
        <h2 id="styles">2. Import the stylesheets</h2>
        <p>Once, before your own styles, in this order. Prismata paints every <code>&lt;button&gt;</code> by element, so without the core stylesheets a button falls back to the browser’s default look.</p>
      </Prose>
      <Code source={STYLES} filename="entry" />

      <Prose>
        <h2 id="provider">3. Add the provider</h2>
        <p>The provider scopes the theme to its own element, so a dark region inside a light page needs no second root. <code>usePrismataTheme</code> throws outside a provider.</p>
      </Prose>
      <Code source={`import { PrismataProvider, Button } from '@prismata/react';

<PrismataProvider palette="prism" mode="light">
  <Button variant="primary">Save</Button>
</PrismataProvider>`} filename="App.tsx" />

      <Prose><h2 id="frameworks">Your framework</h2></Prose>
      <Tabs
        className="tabs-scroll"
        label="Framework"
        items={FRAMEWORKS.map((f) => ({
          id: f.id,
          label: f.label,
          content: (
            <>
              <p className="section-intro">{f.note}</p>
              <Code source={f.code} filename={f.file} />
            </>
          ),
        }))}
      />

      <Prose><h2 id="entry-points">Entry points</h2></Prose>
      <div className="table-shell pr-haze">
        <table className="props-table">
          <tbody>
            <tr><th scope="row">@prismata/react</th><td className="doc">Every component.</td></tr>
            <tr><th scope="row">@prismata/react/blocks</th><td className="doc">The <NextLink href="/blocks">blocks</NextLink>, which products are expected to fork.</td></tr>
            <tr><th scope="row">@prismata/react/editor</th><td className="doc"><code className="inline">RichTextEditor</code>, with TipTap bound to it. TipTap is an optional peer dependency, installed only if you import this.</td></tr>
          </tbody>
        </table>
      </div>

      <Prose><h2 id="next">Next</h2></Prose>
      <div className="related">
        <NextLink href="/components" className="card-link pr-haze"><strong>Components</strong><span className="desc">Every component, by category.</span></NextLink>
        <NextLink href="/guides/theming" className="card-link pr-haze"><strong>Theming</strong><span className="desc">Palettes, modes and the environment.</span></NextLink>
        <NextLink href="/guides/motion" className="card-link pr-haze"><strong>Motion</strong><span className="desc">The recipes, and reduced motion.</span></NextLink>
      </div>
    </article>
  );
}
