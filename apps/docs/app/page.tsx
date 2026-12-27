/* Home (design/docs-site, the Home boards): what the library is, a card read as
 * code, a working screen the reader themes, and where to go next.
 *
 * Every figure is read from @prismata/core at build time; nothing is invented,
 * and no other library is named or compared. */
import NextLink from 'next/link';
import { counts } from '../lib/site';
import { Command } from './_site/Command';
import { Icon } from './_site/Icon';
import { LiveDemo } from './_home/LiveDemo';
import { SignatureCard } from './_home/SignatureCard';

const DOORS = [
  { to: '/components', name: 'Components', line: `${counts.components} parts, from buttons to charts.` },
  { to: '/blocks', name: 'Blocks', line: `${counts.blocks} whole screens to start from.` },
  { to: '/guides/motion', name: 'Guides', line: 'Theming, motion and forms.' },
];

export default function Home() {
  return (
    <div className="home">
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <h1 id="home-title" className="hero-title">React components with real depth.</h1>
          <p className="hero-lead">Accessible, themed by one provider, and built on React Aria.</p>
          <div className="hero-actions">
            <NextLink href="/getting-started" className="pr-button primary"><span className="pr-button-face">Get started</span></NextLink>
            <NextLink href="/components" className="pr-button"><span className="pr-button-face">Browse components</span></NextLink>
          </div>
          <Command line="npm install @prismata/react@alpha @prismata/core" copies="Copy the install command" />
        </div>
        <SignatureCard />
      </section>

      <section className="home-live" aria-labelledby="one-provider">
        <h2 id="one-provider" className="home-heading">One provider themes it all</h2>
        <p className="hero-lead">This is a running screen. Change its theme and the page around it stays as it is.</p>
        <LiveDemo />
      </section>

      <nav className="doors" aria-label="Where to go next">
        {DOORS.map((d) => (
          <NextLink key={d.to} href={d.to} className="door pr-button quiet">
            <strong>{d.name}</strong>
            <span className="door-line">{d.line}</span>
            <Icon name="arrow-right" size={20} className="door-arrow" />
          </NextLink>
        ))}
      </nav>
    </div>
  );
}
