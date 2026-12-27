/* The component page template, used by every component (design/docs-site, the
 * Button boards): what it is, its import line and source, then three tabs.
 *
 * Examples opens with the component running. Where it has two or more simple
 * choices, that first example carries live controls, generated from its props.
 * Props and Accessibility follow their boards. A recipe's values are never
 * restated here: the surfaces link to their own pages. */
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import NextLink from 'next/link';
import { notFound } from 'next/navigation';
import { Kbd, Tabs } from '@prismata/react';
import { exportFor, propsFor } from '../../../lib/props';
import { componentCategories, componentPages, FAMILIES, pageById, type Page } from '../../../lib/site';
import { demoSource } from '../../../lib/demo-source';
import plays from '../../../lib/play.generated.json';
import type { Play } from '../../../lib/play';
import { DOCS } from '../../_docs/pages.generated';
import type { DocModule, Example } from '../../_docs/types';
import { MotionCard } from '../../_docs/live';
import { LiveExample } from '../../_docs/LiveExample';
import { ServerDemo } from '../../_docs/ServerDemo';
import { FramedDemo } from '../../_docs/FramedDemo';
import { DemoFrame } from '../../_site/DemoFrame';
import { Command } from '../../_site/Command';
import { CategoryPage } from '../../_docs/CategoryPage';
import { TablePanel } from '../../_site/TablePanel';
import { Icon } from '../../_site/Icon';
import { Breadcrumb, PropsTable, SurfaceChips } from '../../../lib/page-parts';

const PLAYS = plays as unknown as Record<string, Play>;

export const dynamicParams = false;
export function generateStaticParams() {
  return [...componentPages, ...componentCategories].map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const category = componentCategories.find((c) => c.id === id);
  if (category) return { title: category.name, description: category.line };
  const page = pageById.get(id);
  return page ? { title: page.name, description: DOCS[page.id]?.lead ?? page.anatomy } : {};
}

function Running({ page, example }: { page: Page; example: Example }) {
  const id = `${page.id}-${example.id}`;
  const source = demoSource(example.file);
  if (example.frame) return <FramedDemo id={id} title={example.title} file={example.file} source={source} {...(example.minHeight ? { height: example.minHeight } : {})} />;
  return (
    <DemoFrame id={id} title={example.title} source={source} align={example.align ?? 'center'} minHeight={example.minHeight} filename={example.file.split('/')[1]}>
      <ServerDemo file={example.file} />
    </DemoFrame>
  );
}

function Examples({ page, doc }: { page: Page; doc: DocModule | undefined }) {
  if (!doc) {
    return (
      <section className="page-section">
        <h2 id="examples">Examples</h2>
        <p>This page is generated from the catalogue: a component added to core appears here before its demos are written. Each demo becomes an example, with its source, when it is added under <code className="inline">apps/docs/app/_demos/{page.id}/</code>.</p>
      </section>
    );
  }
  /* The live example is one of the page's own where it can be, and is then not
     shown a second time. */
  const play = PLAYS[page.id];
  const first = doc.examples[0];
  const own = play && first && play.file === first.file ? first : undefined;
  const lead = play ? undefined : first;
  const rest = doc.examples.slice(own ?? lead ? 1 : 0);
  return (
    <>
      <section className="page-section first" aria-labelledby={(own?.body ? own.id : lead?.id) ?? 'playground'}>
        {play ? (
          <>
            {own?.body ? <h2 id={own.id}>{own.title}</h2> : <h2 id="playground" className="visually-hidden">Playground</h2>}
            {own?.body ? <p>{own.body}</p> : null}
            <LiveExample id={page.id} title={own?.title ?? 'Playground'} play={play} minHeight={own?.minHeight} {...(own?.align ? { align: own.align } : {})} />
          </>
        ) : lead ? (
          <>
            <h2 id={lead.id}>{lead.title}</h2>
            {lead.body ? <p>{lead.body}</p> : null}
            <Running page={page} example={lead} />
          </>
        ) : null}
      </section>
      <section className="page-section" aria-labelledby="when-to-use">
        <h2 id="when-to-use">When to use it</h2>
        <p>{doc.choose.prefer}</p>
        {doc.choose.instead.length ? (
          <ul>
            {doc.choose.instead.map((i) => {
              const target = pageById.get(i.id);
              return <li key={i.id}>Use {target ? <NextLink href={`/${target.section}/${i.id}`}>{target.name}</NextLink> : i.id} when {i.when}</li>;
            })}
          </ul>
        ) : null}
      </section>
      {rest.map((ex) => (
        <section key={ex.id} className="page-section" aria-labelledby={ex.id}>
          <h2 id={ex.id}>{ex.title}</h2>
          {ex.body ? <p>{ex.body}</p> : null}
          <Running page={page} example={ex} />
        </section>
      ))}
      {doc.motion.length ? (
        <section className="page-section" aria-labelledby="motion">
          <h2 id="motion">Motion</h2>
          <p>The component plays these itself. Try each one; the second copy runs at a quarter of its speed.</p>
          {doc.motion.map((m) => <MotionCard key={m.recipe} recipeId={m.recipe} marks={m.marks} specimen={<ServerDemo file={m.live} />} />)}
        </section>
      ) : null}
    </>
  );
}

function Accessibility({ page, doc }: { page: Page; doc: DocModule | undefined }) {
  return (
    <>
      <section className="page-section first" aria-labelledby="keyboard">
        <h2 id="keyboard">Keyboard</h2>
        {doc?.a11y.keys.length ? (
          <TablePanel label="Keyboard">
            <thead><tr><th scope="col">Key</th><th scope="col">What it does</th></tr></thead>
            <tbody>
              {doc.a11y.keys.map(([keys, does]) => (
                <tr key={keys.join()}><th scope="row"><span className="keys">{keys.map((k) => <Kbd key={k}>{k}</Kbd>)}</span></th><td>{does}</td></tr>
              ))}
            </tbody>
          </TablePanel>
        ) : <p>It has no keys of its own. What it contains keeps its own.</p>}
      </section>
      <section className="page-section" aria-labelledby="screen-readers">
        <h2 id="screen-readers">For screen readers</h2>
        <p>{doc?.a11y.roles ?? page.semantics}</p>
      </section>
      {doc?.a11y.notes.length ? (
        <section className="page-section" aria-labelledby="notes">
          <h2 id="notes">Good to know</h2>
          <ul>{doc.a11y.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </section>
      ) : null}
    </>
  );
}

export default async function ComponentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const category = componentCategories.find((c) => c.id === id);
  if (category) return <CategoryPage category={category} />;
  const page = pageById.get(id);
  if (!page || page.section !== 'components') notFound();
  const doc = DOCS[page.id];
  const family = FAMILIES[page.id];
  const names = doc?.imports ?? [exportFor(page.name)].filter((n): n is string => !!n);
  const importLine = names.length ? `import { ${names.join(', ')} } from '@prismata/react';` : null;
  const propsEntries = (Array.isArray(doc?.props) ? doc.props : [doc?.props ?? names[0] ?? '']).flatMap((k) => propsFor(k));
  const file = propsEntries.find((e) => e.file)?.file;
  const index = componentPages.findIndex((p) => p.id === page.id);
  const prev = componentPages[index - 1];
  const next = componentPages[index + 1];
  const related: Page[] = doc
    ? doc.related.map((id) => pageById.get(id)).filter((p): p is Page => !!p)
    : componentPages.filter((p) => p.category === page.category && p.id !== page.id).slice(0, 4);

  const props: ReactNode = (
    <>
      {propsEntries.some((e) => e.members)
        ? propsEntries.map((e) => <PropsTable key={e.name} entry={e} />)
        : <section className="page-section first"><h2 id="props">Props</h2><p>This component’s props are in the package’s type declarations. They aren’t listed here yet.</p></section>}
      <section className="page-section" aria-labelledby="made-of">
        <h2 id="made-of">What it’s made of</h2>
        <dl className="facts">
          <dt>Materials</dt>
          <dd><SurfaceChips ids={page.surface} />{page.surface.includes('none') ? <span>None of its own</span> : null}</dd>
          <dt>States</dt>
          <dd>{page.states.join(', ')}</dd>
          {family ? <><dt>Includes</dt><dd>{page.members.map((m) => m.name).join(', ')}. {family.reason}</dd></> : null}
        </dl>
      </section>
    </>
  );

  return (
    <article className="page component-page">
      <Breadcrumb items={[['Components', '/components'], [page.categoryName, `/components/${page.category}`]]} />
      <h1 className="page-title">{page.name}</h1>
      <p className="lead">{doc?.lead ?? page.anatomy}</p>

      <div className="page-actions">
        {importLine ? (
          <Command line={importLine} copies="Copy the import" />
        ) : null}
        <a className="pr-button quiet" href={`https://github.com/boomerbowser/prismata-react/tree/main/${file ?? 'src/components'}`} target="_blank" rel="noreferrer">
          <span className="pr-button-face"><Icon name="external" size={16} /> Source<span className="visually-hidden"> on GitHub (opens in a new tab)</span></span>
        </a>
      </div>

      <Tabs
        className="page-tabs bare-tabs"
        label={`${page.name} documentation`}
        items={[
          { id: 'examples', label: 'Examples', content: <Examples page={page} doc={doc} /> },
          { id: 'props', label: 'Props', content: props },
          { id: 'accessibility', label: 'Accessibility', content: <Accessibility page={page} doc={doc} /> },
        ]}
      />

      <section className="page-section" aria-labelledby="related">
        <h2 id="related">Related</h2>
        <ul className="related-list pr-frost">
          {related.map((p) => <li key={p.id}><NextLink href={`/${p.section}/${p.id}`} className="pr-nav-item">{p.name}</NextLink></li>)}
        </ul>
      </section>
      <nav className="pager" aria-label="Previous and next component">
        {prev ? <NextLink href={`/components/${prev.id}`} className="pr-button quiet" rel="prev"><span className="pr-button-face"><span className="visually-hidden">Previous: </span><Icon name="chevron-right" size={16} className="pager-back" /> {prev.name}</span></NextLink> : <span />}
        {next ? <NextLink href={`/components/${next.id}`} className="pr-button quiet" rel="next"><span className="pr-button-face"><span className="visually-hidden">Next: </span>{next.name} <Icon name="chevron-right" size={16} className="pager-on" /></span></NextLink> : null}
      </nav>
    </article>
  );
}
