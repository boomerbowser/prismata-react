/* Blocks (design/docs-site, the Blocks board): their own section beside
 * Components (Meridian, 26 November 2026). A block is a starting point to fork,
 * so each tile shows the real one running. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { blocks } from '../../lib/site';
import { blockDoc } from '../_blocks/content';
import { BlockThumb } from '../_blocks/BlockLive';
import { Find } from '../_site/Find';

export const metadata: Metadata = { title: 'Blocks', description: `${blocks.length} whole pieces of a product, to copy and change.` };

export default function BlocksIndex() {
  return (
    <Find title="Blocks" one="block" section="blocks" lead={`${blocks.length} whole pieces of a product. Copy one and make it yours.`}>
      <ul className="tiles tiles-blocks">
        {blocks.map((b) => (
          <li key={b.id} className="tile tile-block pr-frost">
            <BlockThumb frame={blockDoc(b.id).tile ? `${b.id}-tile` : b.id} width={blockDoc(b.id).thumb ?? 640} />
            <h2><NextLink href={`/blocks/${b.id}`} className="tile-link">{b.name}</NextLink></h2>
          </li>
        ))}
      </ul>
    </Find>
  );
}
