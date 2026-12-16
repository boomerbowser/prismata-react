/* Home. A pitch for an engineer choosing a React component library, with a
 * working product UI in the upper half of the page that the reader re-themes.
 *
 * Every figure on this page is read from @prismata/core and the library at
 * build time; nothing is invented, and no other library is named or compared. */
import NextLink from 'next/link';
import { CopyButton } from '@prismata/react';
import motionRecipes from '@prismata/core/motion-recipes';
import reactPackage from '@prismata/react/package.json';
import { blocks, componentCategories, counts, surfaces } from '../lib/site';
import { demoSource } from '../lib/demo-source';
import { Icon } from './_site/Icon';
import { LiveDemo, MaterialStack } from './_home/HomeLive';

const INSTALL = 'npm install @prismata/react@alpha @prismata/core';
const VERSION = (reactPackage as { version: string }).version;
const recipeCount = (motionRecipes as unknown as { recipes: unknown[] }).recipes.length;

const WHY = [
  {
    icon: 'layers-minus', title: 'Materials, not flat fills',
    body: `Plastic grounds the view, Frost holds panels, Resin floats the controls and Haze carries text. ${surfaces.length} surfaces in all, each with fallbacks for reduced transparency and forced colours.`,
    to: '/surfaces', link: 'Browse the surfaces',
  },
  {
    icon: 'accessibility', title: 'Accessible by construction',
    body: 'Built on React Aria, so keyboard, screen reader and pointer behaviour come from a maintained foundation. Focus rings show for the keyboard only, never on a click.',
    to: '/guides/accessibility', link: 'Accessibility guide',
  },
  {
    icon: 'activity-square', title: 'Motion with physics',
    body: `${recipeCount} motion recipes, each with a fitted spring that SwiftUI and Compose share. Nothing moves at rest, and reduced motion keeps every state change.`,
    to: '/guides/motion', link: 'See them move',
  },
  {
    icon: 'monitor', title: 'Renders on the server',
    body: 'This documentation is server-rendered by Next.js with the library itself. The installation guide covers TanStack Start, React Router, Gatsby and Redwood, and esbuild where there is no framework.',
    to: '/getting-started', link: 'Installation',
  },
];

export default function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-copy">
          <NextLink className="hero-chip pr-frost-haze" href="/getting-started">
            <span className="hero-chip-tag">Alpha</span><span className="hero-chip-version"><bdi>{VERSION}</bdi> is on npm</span>
          </NextLink>
          <h1 className="hero-title">React components with real depth, and nothing left out.</h1>
          <p className="hero-lead">
            Prismata React is Meridian’s design system for React: {counts.components} accessible components and {counts.blocks} ready-made blocks,
            built on React Aria, made of Prismata’s materials, and themed per subtree by one provider.
          </p>
          <div className="hero-actions">
            <NextLink href="/getting-started" className="pr-button primary hero-cta">Get started</NextLink>
            <NextLink href="/components" className="pr-button hero-cta">Browse components</NextLink>
          </div>
          <div className="install pr-haze flat sunken">
            <code>{INSTALL}</code>
            <CopyButton value={INSTALL} label="Copy" />
          </div>
        </div>
        <MaterialStack />
      </section>

      <LiveDemo source={demoSource('home/Workspace.tsx')} />

      <section className="home-why" aria-labelledby="why">
        <div className="home-section-head">
          <h2 id="why">A complete component library, with a material system of its own</h2>
        </div>
        <div className="why-grid">
          {WHY.map((w) => (
            <article key={w.title} className="why-card pr-haze">
              <span className="why-icon"><Icon name={w.icon} size={20} /></span>
              <h3>{w.title}</h3>
              <p>{w.body}</p>
              <NextLink href={w.to} className="why-link">{w.link} <Icon name="arrow-up-right" size={14} /></NextLink>
            </article>
          ))}
        </div>
      </section>

      <section className="home-browse" aria-labelledby="browse">
        <div className="home-section-head row-head">
          <div>
            <h2 id="browse">{counts.components} components, {counts.blocks} blocks</h2>
          </div>
          <NextLink href="/components" className="chip-link">All components</NextLink>
        </div>
        <div className="browse-grid">
          {componentCategories.map((c) => (
            <NextLink key={c.id} href={`/components#${c.id}`} className="browse-tile pr-haze">
              <strong>{c.name}</strong>
              <span className="muted">{c.pages.length + c.pages.reduce((n, p) => n + p.members.length, 0)}</span>
            </NextLink>
          ))}
          <NextLink href="/blocks" className="browse-tile blocks-tile pr-frost">
            <strong>Blocks</strong>
            <span>{blocks.length} complete screens to fork: sign-in, pricing, settings, checkout and more</span>
          </NextLink>
        </div>
      </section>

      <section className="home-end pr-frost" aria-labelledby="end">
        <div>
          <h2 id="end">Start with one component</h2>
          <p className="muted">Install the package, wrap your app in <code className="inline">PrismataProvider</code>, and every component inherits the theme.</p>
        </div>
        <div className="hero-actions">
          <NextLink href="/getting-started" className="pr-button primary hero-cta">Installation</NextLink>
          <NextLink href="/platforms" className="pr-button hero-cta">Platforms</NextLink>
        </div>
      </section>
    </div>
  );
}
