/* Platforms (Meridian's answer to open question 5, first built as "Sister
 * libraries"): one Card per planned platform library, with a preview image, a
 * name, the platforms it targets, a short description and a disabled
 * "Coming Soon!" button in place of "Open".
 *
 * The platforms come from @prismata/core's library registry, so a library added
 * there appears here with no further step. None has a name yet (`name: null`),
 * so the names and descriptions are placeholders, marked as such for whoever
 * fills them in. The preview images are drawn from the same materials, so they
 * re-theme with the environment like everything else. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { Button, Card } from '@prismata/react';
import { platformLibraries } from '../../lib/site';

export const metadata: Metadata = { title: 'Platforms', description: 'Prismata’s component libraries for each platform.' };

type Device = 'phone' | 'tablet' | 'desktop';

const PLACEHOLDER: Record<string, { name: string; targets: string; blurb: string; device: Device }> = {
  'react-native': { name: 'Prismata Native', targets: 'iOS and Android', device: 'phone', blurb: 'Placeholder: Prismata’s materials and motion for React Native apps on iOS and Android, sharing tokens with this library.' },
  swiftui: { name: 'Prismata for SwiftUI', targets: 'iPhone, iPad and Mac', device: 'tablet', blurb: 'Placeholder: native SwiftUI views for iPhone, iPad and Mac, with the same springs as the web, fitted for SwiftUI.' },
  compose: { name: 'Prismata for Compose', targets: 'Android', device: 'phone', blurb: 'Placeholder: Jetpack Compose components for Android, reading Prismata’s Kotlin token export.' },
  rust: { name: 'Prismata for Rust', targets: 'Windows and Linux', device: 'desktop', blurb: 'Placeholder: native desktop components for Windows and Linux, with the same materials, springs and accessibility contracts as the web.' },
};

function Preview({ device }: { device: Device }) {
  return (
    <div className={`lib-preview pr-plastic ${device}`} role="img" aria-label="Placeholder preview of the library’s documentation site">
      <span className="specimen-band" aria-hidden="true" />
      <div className="lib-device pr-frost" aria-hidden="true">
        <span className="lib-bar pr-haze" />
        <span className="lib-row pr-haze" />
        <span className="lib-row short pr-haze" />
        <span className="lib-pill pr-resin" />
      </div>
    </div>
  );
}

export default function Platforms() {
  const planned = platformLibraries.filter((l) => l.status === 'planned');
  return (
    <div className="libraries-page">
      <header className="libraries-head">
        <h1 className="page-title">Prismata on every platform</h1>
        <p className="lead">
          Prismata React is the first of Prismata’s component libraries. Each platform gets its own, built against the same tokens,
          materials and motion recipes, so a product looks and moves alike wherever it runs.
        </p>
      </header>
      <div className="library-grid">
        {planned.map((l) => {
          const p = PLACEHOLDER[l.platform] ?? { name: `Prismata for ${l.framework}`, targets: '', blurb: 'Placeholder description.', device: 'phone' as const };
          return (
            <Card key={l.platform} aria-labelledby={`lib-${l.platform}`} className="library-card">
              <Preview device={p.device} />
              <div className="library-body">
                <span className="library-platform">{l.framework}{p.targets ? ` for ${p.targets}` : ''}</span>
                <h2 id={`lib-${l.platform}`}>{p.name}</h2>
                <p>{p.blurb}</p>
                <Button isDisabled>Coming Soon!</Button>
              </div>
            </Card>
          );
        })}
      </div>
      <p className="libraries-foot muted">
        Looking for the design system itself, its materials and specification? That is <a href="https://github.com/boomerbowser/prismata-preview" target="_blank" rel="noreferrer">Prismata’s own site</a>.
        Back to <NextLink href="/getting-started">installing Prismata React</NextLink>.
      </p>
    </div>
  );
}
