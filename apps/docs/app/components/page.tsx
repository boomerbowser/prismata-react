/* All components, by category. Dense cards (name and one line), the way MUI's
   and PrimeReact's overviews read, with a jump row at the top. Blocks are not
   here: they have their own section, linked at the foot. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { componentCategories, counts } from '../../lib/site';

export const metadata: Metadata = { title: 'Components' };

export default function ComponentsIndex() {
  return (
    <article className="page">
      <h1 className="page-title">Components</h1>
      <p className="lead">
        {counts.components} components in {counts.categories} categories, each built on React Aria and made of Prismata’s materials.
        Every one has a page; parts that only exist inside another share their parent’s.
      </p>
      <nav aria-label="Categories" className="jump-row">
        {componentCategories.map((c) => (
          <a key={c.id} href={`#${c.id}`} className="chip-link">
            {c.name} <span className="muted">{c.pages.length}</span>
          </a>
        ))}
      </nav>
      {componentCategories.map((c) => (
        <section key={c.id} aria-labelledby={c.id}>
          <div className="cat-head">
            <h2 id={c.id}>{c.name}</h2>
            <span>{c.pages.length} pages</span>
          </div>
          <div className="card-grid">
            {c.pages.map((p) => (
              <NextLink key={p.id} href={`/components/${p.id}`} className="card-link pr-haze">
                <strong>{p.name}</strong>
                <span className="desc">{p.anatomy}</span>
              </NextLink>
            ))}
          </div>
        </section>
      ))}
      <aside className="callout pr-frost" aria-label="Blocks">
        <div>
          <strong>Building a whole screen?</strong>
          <p className="muted">Blocks are complete, forkable arrangements of these components: sign-in, pricing, settings, checkout and more.</p>
        </div>
        <NextLink href="/blocks" className="chip-link">Browse blocks</NextLink>
      </aside>
    </article>
  );
}
