/* Surfaces (design/docs-site, the Surfaces board): the five materials and the
 * overlay, each drawn live, then every surface core makes from them. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { surfaces } from '../../lib/site';
import { MATERIALS, MaterialScene } from '../_surfaces/MaterialScene';

export const metadata: Metadata = { title: 'Surfaces', description: 'The materials every Prismata component is made of, and the surfaces made from them.' };

/* The three whose tile already says all of it. */
const DRAWN = new Set(['plastic', 'frost', 'overlay']);

export default function SurfacesIndex() {
  return (
    <div className="index">
      <header className="index-head">
        <h1 className="page-title">Surfaces</h1>
        <p className="lead">What every component is made of, and which one to choose for your own.</p>
      </header>
      <ul className="tiles">
        {MATERIALS.map((m) => (
          <li key={m.id} className="tile pr-frost">
            <MaterialScene id={m.id} />
            <h2><NextLink href={`/surfaces/${m.id}`} className="tile-link">{m.name}</NextLink></h2>
            <p>{m.line}</p>
          </li>
        ))}
      </ul>
      <section className="index-section" aria-labelledby="made-from-them">
        <h2 id="made-from-them">Made from them</h2>
        <ul className="related-list index-list pr-frost">
          {surfaces.filter((s) => !DRAWN.has(s.id)).map((s) => <li key={s.id}><NextLink href={`/surfaces/${s.id}`} className="pr-nav-item">{s.name}</NextLink></li>)}
        </ul>
      </section>
    </div>
  );
}
