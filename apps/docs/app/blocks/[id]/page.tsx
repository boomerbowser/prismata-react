/* A block's page, built around forking it: a preview at desktop, tablet and
 * phone widths, the demo as code, the block's complete source to copy, the
 * components it is built from (read from that source's imports), and its
 * props. No anatomy, surfaces or motion regions: those belong to the
 * components it is made of. No board draws this page: it is the component page's
 * template. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { notFound } from 'next/navigation';
import { Tabs } from '@prismata/react';
import { propsFor } from '../../../lib/props';
import { blocks, pageById } from '../../../lib/site';
import { demoSource, librarySource } from '../../../lib/demo-source';
import { Breadcrumb, Pager, PropsTable } from '../../../lib/page-parts';
import { BLOCK_DOCS, blockDoc, builtFrom } from '../../_blocks/content';
import { BlockPreview } from '../../_blocks/BlockLive';
import { Code } from '../../_site/Code';
import { Command } from '../../_site/Command';

export const dynamicParams = false;
export function generateStaticParams() {
  return blocks.map((b) => ({ id: b.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const page = pageById.get((await params).id);
  return page ? { title: page.name, description: BLOCK_DOCS[page.id]?.lead ?? page.anatomy } : {};
}

export default async function BlockPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const page = pageById.get(id);
  if (!page || page.section !== 'blocks') notFound();
  const doc = blockDoc(id);
  const source = librarySource(doc.source);
  const parts = builtFrom(source).map((p) => pageById.get(p)).filter((p) => !!p);

  return (
    <article className="page component-page">
      <Breadcrumb items={[['Blocks', '/blocks'], [page.name]]} />
      <h1 className="page-title">{page.name}</h1>
      <p className="lead">{doc.lead}</p>
      <div className="page-actions">
        <Command line={`import { ${doc.exportName} } from '@prismata/react/blocks';`} copies="Copy the import" />
      </div>
      <div className="block-preview"><BlockPreview id={id} name={page.name} height={doc.height} /></div>
      <Tabs
        className="page-tabs bare-tabs"
        label={`${page.name} documentation`}
        items={[
          { id: 'usage', label: 'Usage', content: (
            <section className="page-section">
              <h2 id="usage">Use it as it is</h2>
              <p>This is the file that draws the preview above.</p>
              <Code source={demoSource(doc.demo)} filename={`${doc.exportName}Demo.tsx`} subject="the usage code" />
            </section>
          ) },
          { id: 'source', label: 'Source', content: (
            <section className="page-section">
              <h2 id="source">Make it yours</h2>
              <p>This is the whole component, from <code className="inline">src/{doc.source}</code>. Copy it with its stylesheet, then change what you like.</p>
              <Code source={source} filename={doc.source.split('/').pop()} collapsedLines={24} subject="the source" />
            </section>
          ) },
          { id: 'props', label: 'Props', content: (
            <>
              {propsFor(doc.exportName).map((e) => <PropsTable key={e.name} entry={e} />)}
              <section className="page-section" aria-labelledby="states">
                <h2 id="states">States</h2>
                <p>{page.states.join(', ')}</p>
              </section>
            </>
          ) },
        ]}
      />
      <section className="page-section" aria-labelledby="built-from">
        <h2 id="built-from">Built from</h2>
        <ul className="related-list pr-frost">
          {parts.map((p) => <li key={p.id}><NextLink href={`/${p.section}/${p.id}`} className="pr-nav-item">{p.name}</NextLink></li>)}
        </ul>
      </section>
      <Pager pages={blocks} id={id} what="block" />
    </article>
  );
}
