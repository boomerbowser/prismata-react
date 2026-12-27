/* Installation (design/docs-site, the Installation boards): three steps, then
 * where the provider goes in the framework a reader uses.
 *
 * The packages, the import order, the provider and the esbuild command are the
 * library README's own. Each framework's file is that framework's current
 * template, for the development team to confirm. */
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Code } from '../_site/Code';
import { Command } from '../_site/Command';
import { Frameworks, type Framework } from './Frameworks';

export const metadata: Metadata = { title: 'Installation' };

const FRAMEWORKS: Framework[] = [
  { id: 'next', label: 'Next.js', file: 'app/providers.tsx', note: 'The provider is a client component. Import the styles in app/layout.tsx.', code: `'use client';
import { PrismataProvider } from '@prismata/react';

export function Providers({ children }: { children: React.ReactNode }) {
  return <PrismataProvider palette="prism" mode="system">{children}</PrismataProvider>;
}

// app/layout.tsx: <body><Providers>{children}</Providers></body>` },
  { id: 'tanstack', label: 'TanStack', file: 'src/routes/__root.tsx', note: 'Wrap the root route’s outlet, and import the styles in this file.', code: `import { Outlet, createRootRoute } from '@tanstack/react-router';
import { PrismataProvider } from '@prismata/react';

export const Route = createRootRoute({
  component: () => (
    <PrismataProvider palette="prism" mode="system"><Outlet /></PrismataProvider>
  ),
});` },
  { id: 'react-router', label: 'React Router', file: 'app/root.tsx', note: 'In framework mode, wrap the root Outlet and import the styles in this file.', code: `import { Outlet } from 'react-router';
import { PrismataProvider } from '@prismata/react';

export default function App() {
  return <PrismataProvider palette="prism" mode="system"><Outlet /></PrismataProvider>;
}` },
  { id: 'gatsby', label: 'Gatsby', file: 'gatsby-browser.tsx and gatsby-ssr.tsx', note: 'Both files export the same wrapRootElement. Import the styles in gatsby-browser.tsx.', code: `import { PrismataProvider } from '@prismata/react';

export const wrapRootElement = ({ element }) => (
  <PrismataProvider palette="prism" mode="system">{element}</PrismataProvider>
);` },
  { id: 'redwood', label: 'Redwood', file: 'web/src/App.tsx', note: 'It goes inside RedwoodProvider, around the Routes. Import the styles in this file.', code: `import { PrismataProvider } from '@prismata/react';

const App = ({ children }) => (
  <RedwoodProvider>
    <PrismataProvider palette="prism" mode="system">{children}</PrismataProvider>
  </RedwoodProvider>
);` },
  { id: 'bundler', label: 'None', file: 'server.jsx', note: 'To render on a server, bundle first: Node alone can’t load the package’s JSON. The styles belong to the page, so a server bundle leaves them out.', code: `esbuild server.jsx --bundle --platform=node --format=esm --jsx=automatic \\
  --loader:.css=empty --outfile=server.mjs` },
];

function Step({ id, title, line, children }: { id: string; title: string; line: string; children: ReactNode }) {
  return (
    <section className="page-section step" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <p>{line}</p>
      {children}
    </section>
  );
}

export default function Installation() {
  return (
    <article className="page">
      <h1 className="page-title">Installation</h1>
      <p className="lead">Three steps. Prismata React is an alpha, so its API can still change.</p>

      <Step id="install" title="Install" line="The library, and the core package it draws from.">
        <Command line="npm install @prismata/react@alpha @prismata/core" copies="Copy the install command" />
      </Step>

      <Step id="styles" title="Import the styles" line="Once, before your own, in this order.">
        <Code filename="Entry file" subject="the style imports" source={`import '@prismata/core/theme';
import '@prismata/core/css';
import '@prismata/react/styles.css';`} />
      </Step>

      <Step id="provider" title="Add the provider" line="It themes everything inside it, so part of a page can be dark while the rest is light.">
        <Code filename="App.tsx" subject="the provider" source={`import { Button, PrismataProvider } from '@prismata/react';

<PrismataProvider palette="prism" mode="system">
  <Button variant="primary">Save</Button>
</PrismataProvider>`} />
      </Step>

      <Step id="frameworks" title="Your framework" line="Where the provider goes in the one you use.">
        <Frameworks frameworks={FRAMEWORKS} />
      </Step>
    </article>
  );
}
