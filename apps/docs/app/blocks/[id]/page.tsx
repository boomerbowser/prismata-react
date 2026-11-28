/* A block's page, built around forking it: a preview at desktop, tablet and
 * phone widths, the demo as code, the block's complete source to copy, the
 * components it is built from (read from that source's imports), and its
 * props. No anatomy, surfaces or motion regions: those belong to the
 * components it is made of. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { notFound } from 'next/navigation';
import { CopyButton, Tabs } from '@prismata/react';
import { blocks, pageById, propsFor } from '../../../lib/site';
import { demoSource, librarySource } from '../../../lib/demo-source';
import { Breadcrumb, PropsTable } from '../../../lib/page-parts';
import { BLOCK_DOCS, builtFrom } from '../../_blocks/content';
import { BlockPreview } from '../../_blocks/BlockLive';
import { Code } from '../../_site/Code';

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
  const doc = BLOCK_DOCS[id];

  if (!doc) {
    return (
      <article className="page wide-page">
        <Breadcrumb items={[['Blocks', '/blocks'], [page.name]]} />
        <h1 className="page-title">{page.name}</h1>
        <p className="lead">{page.anatomy}</p>
        <div className="planned-note pr-haze">
          <p className="flush-top">This block’s page is generated from the catalogue. Its preview appears when its demo is added under <code className="inline">apps/docs/app/_demos/blocks/</code>.</p>
          <p className="muted">Written out in full so far: <NextLink href="/blocks/auth-block">Auth block</NextLink>, <NextLink href="/blocks/pricing-block">Pricing block</NextLink> and <NextLink href="/blocks/settings-block">Settings block</NextLink>.</p>
        </div>
      </article>
    );
  }

  const source = librarySource(doc.source);
  const file = doc.source.split('/').pop()!;
  const parts = builtFrom(source).map((p) => pageById.get(p)).filter((p) => !!p);
  const importLine = `import { ${doc.exportName} } from '@prismata/react/blocks';`;

  return (
    <article className="page wide-page">
      <Breadcrumb items={[['Blocks', '/blocks'], [page.name]]} />
      <h1 className="page-title">{page.name}</h1>
      <p className="lead">{doc.lead}</p>
      <dl className="facts">
        <dt>Import</dt>
        <dd><code className="import-line pr-haze flat sunken">{importLine}</code><CopyButton value={importLine} label="Copy the import" /></dd>
        <dt>Built from</dt>
        <dd>{parts.map((p) => <NextLink key={p.id} href={`/components/${p.id}`} className="chip-link">{p.name}</NextLink>)}</dd>
        <dt>States</dt>
        <dd className="state-list">{page.states.join(', ')}</dd>
      </dl>
      <BlockPreview id={id} name={doc.exportName} height={doc.height} />
      <Tabs
        className="page-tabs"
        label={`${page.name} documentation`}
        items={[
          { id: 'usage', label: 'Usage', content: (
            <>
              <p className="section-intro">The preview above, as code. This is the file that renders it.</p>
              <Code source={demoSource(doc.demo)} filename={`${doc.exportName}Demo.tsx`} />
            </>
          ) },
          { id: 'source', label: 'Fork the source', content: (
            <>
              <p className="section-intro">Blocks are meant to be copied into your product and changed. This is the complete component from <code className="inline">src/{doc.source}</code>; copy it with its stylesheet, then edit freely.</p>
              <Code source={source} filename={file} collapsedLines={24} />
            </>
          ) },
          { id: 'props', label: 'Props', content: <>{propsFor(doc.exportName).map((e) => <PropsTable key={e.name} entry={e} />)}</> },
        ]}
      />
    </article>
  );
}
