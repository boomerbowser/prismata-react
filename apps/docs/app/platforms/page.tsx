/* Platforms (design/docs-site, the Platforms board): one card per library in
 * core's registry. Prismata React's own is the only one with somewhere to go. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { Button } from '@prismata/react';
import { platforms } from '../../lib/platforms';

export const metadata: Metadata = { title: 'Platforms', description: 'Prismata’s component libraries, one for each platform.' };

export default function Platforms() {
  return (
    <div className="index">
      <header className="index-head">
        <h1 className="page-title">Platforms</h1>
        <p className="lead">The same design, built for each platform in its own way.</p>
      </header>
      <ul className="tiles">
        {platforms.map((l) => (
          <li key={l.id} className="platform pr-frost">
            <div className="platform-plate pr-haze raised">
              <h2>{l.name}</h2>
              <p>{l.runsOn}</p>
              <p className="platform-status">{l.status}</p>
            </div>
            {l.built
              ? <NextLink href="/getting-started" className="pr-button primary"><span className="pr-button-face">Read the installation</span></NextLink>
              : <Button isDisabled>Coming soon</Button>}
          </li>
        ))}
      </ul>
    </div>
  );
}
