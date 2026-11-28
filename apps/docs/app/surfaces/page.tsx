/* Surfaces: Prismata's closed set of material compositions. Each card shows
   the class on Plastic, so the thumbnails re-theme with the environment. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { surfaces } from '../../lib/prismata';
import { wornBy } from '../../lib/site';

export const metadata: Metadata = { title: 'Surfaces' };

const classesOf = (selector: string | null) => (selector && /^(\.[\w-]+)+$/.test(selector) ? selector.split('.').filter(Boolean).join(' ') : null);

export default function SurfacesIndex() {
  const shown = surfaces.filter((s) => s.id !== 'none');
  return (
    <article className="page wide-page">
      <h1 className="page-title">Surfaces</h1>
      <p className="lead">
        Every component is made of one or more of these {shown.length} surfaces, Prismata’s closed set of material compositions.
        Each is one class in <code className="inline">@prismata/core</code>, with fallbacks for opaque effects, reduced transparency and forced colours.
      </p>
      <div className="surface-grid">
        {shown.map((s) => {
          const cls = classesOf(s.selector);
          const n = wornBy(s.id).length;
          return (
            <NextLink key={s.id} href={`/surfaces/${s.id}`} className="surface-card pr-haze">
              <span className="surface-thumb pr-plastic" aria-hidden="true">
                <span className="specimen-band" />
                {/* Core coats a Resin control on its element; inside a link the
                    thumbnail cannot be a button, so it wears .pr-control,
                    which coats any element. */}
                {cls ? <span className={`mini ${cls}${/\bpr-button\b/.test(cls) ? ' pr-control' : ''}`} /> : <span className="mini-text">{s.selector}</span>}
              </span>
              <span className="surface-text">
                <strong>{s.name}</strong>
                <span className="muted">{s.materials.join(', ') || 'No material'}, in {n} {n === 1 ? 'component' : 'components'}</span>
              </span>
            </NextLink>
          );
        })}
      </div>
    </article>
  );
}
