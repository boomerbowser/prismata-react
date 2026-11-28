/* Blocks: their own section beside Components (Meridian, 26 November 2026). A
   block is a starting point to fork, so the index shows each one running. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { blocks, blockCategoryDescription } from '../../lib/site';
import { BLOCK_DOCS } from '../_blocks/content';
import { BlockThumb } from '../_blocks/BlockLive';

export const metadata: Metadata = { title: 'Blocks' };

export default function BlocksIndex() {
  const previewed = blocks.filter((b) => BLOCK_DOCS[b.id]);
  const plain = blocks.filter((b) => !BLOCK_DOCS[b.id]);
  return (
    <article className="page wide-page">
      <h1 className="page-title">Blocks</h1>
      <p className="lead">
        {blocks.length} complete arrangements of components that solve a recognisable product problem. A block is opinionated on
        purpose: copy it, then make it yours. Import from <code className="inline">@prismata/react/blocks</code>.
      </p>
      <p className="muted small measure">{blockCategoryDescription.split('. ').slice(1, 3).join('. ')}.</p>
      <div className="block-grid">
        {previewed.map((b) => (
          <NextLink key={b.id} href={`/blocks/${b.id}`} className="block-card pr-haze">
            <BlockThumb id={b.id} height={BLOCK_DOCS[b.id]!.height} />
            <span className="block-card-text">
              <strong>{b.name}</strong>
              <span className="desc">{b.anatomy}</span>
            </span>
          </NextLink>
        ))}
      </div>
      {/* Blocks whose demo is not written yet get a plain card, never an empty preview box. */}
      {plain.length ? (
        <>
          <h2 id="more-blocks">More blocks</h2>
          <div className="card-grid wide-cards">
            {plain.map((b) => (
              <NextLink key={b.id} href={`/blocks/${b.id}`} className="card-link pr-haze">
                <strong>{b.name}</strong>
                <span className="desc">{b.anatomy}</span>
              </NextLink>
            ))}
          </div>
        </>
      ) : null}
    </article>
  );
}
