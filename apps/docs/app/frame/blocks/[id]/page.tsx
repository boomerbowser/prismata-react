/* One block alone, for the preview iframes on /blocks. A block that starts closed
   has a second page, open, for its tile on the index. The shell is left out
   for /frame/ paths (app/_site/SiteFrame.tsx), and these pages are not in the
   navigation or search, and ask not to be indexed. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { pageById } from '../../../../lib/site';
import { BLOCK_DOCS } from '../../../_blocks/content';
import { BlockFrame } from '../../../_blocks/BlockLive';
import { ServerDemo } from '../../../_docs/ServerDemo';

export const metadata: Metadata = { title: 'Block preview', robots: { index: false, follow: false } };

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.entries(BLOCK_DOCS).flatMap(([id, doc]) => [{ id }, ...(doc.tile ? [{ id: `${id}-tile` }] : [])]);
}

export default async function Frame({ params }: { params: Promise<{ id: string }> }) {
  const asked = (await params).id;
  const id = asked.replace(/-tile$/, '');
  const doc = BLOCK_DOCS[id];
  if (!doc) notFound();
  return <BlockFrame title={pageById.get(id)?.name ?? doc.exportName} ownsMain={doc.ownsMain ?? false}><ServerDemo file={asked === id ? doc.demo : doc.tile!} /></BlockFrame>;
}
