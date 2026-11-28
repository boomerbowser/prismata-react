/* The component page template, used by every component.
 *
 * Above the fold: breadcrumb, title, one-line lead, a facts strip (import,
 * surfaces, states, source), then the live playground or the first example.
 * Below it, three tabs (Examples, Props, Accessibility) using Prismata's own
 * Tabs. Motion sits inside Examples, played live. Related links close the page.
 *
 * The proposal's eight regions all survive except Parity, which is internal
 * and never reaches a page. A recipe's values are never restated here: the
 * surfaces link to their own pages (the redundancy rule, HANDOFF §1). */
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import NextLink from 'next/link';
import { notFound } from 'next/navigation';
import { CopyButton, Kbd, Prose, Tabs } from '@prismata/react';
import { componentPages, exportFor, FAMILIES, pageById, propsFor, type Page, type PropsEntry } from '../../../lib/site';
import { demoSource } from '../../../lib/demo-source';
import { DOCS, type DocModule } from '../../_docs/content';
import { Demo, MotionCard, Playground } from '../../_docs/live';
import { DemoFrame } from '../../_site/DemoFrame';
import { Icon } from '../../_site/Icon';
import { Breadcrumb, SurfaceChips, md } from '../../../lib/page-parts';

export const dynamicParams = false;
export function generateStaticParams() {
  return componentPages.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const page = pageById.get((await params).id);
  return page ? { title: page.name, description: DOCS[page.id]?.lead ?? page.anatomy } : {};
}

const typeParts = (type: string) => type.split(/\s*\|\s*/).map((t, i) => <code key={i} className="type-token">{t}</code>);

function PropsTable({ entry }: { entry: PropsEntry }) {
  if (!entry.members) return null;
  return (
    <>
      <h3 id={`props-${entry.name}`} data-toc-label={entry.name}><code className="inline">{entry.name}</code></h3>
      <div className="table-shell pr-haze">
        <table className="props-table">
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>
            {entry.members.map((m) => (
              <tr key={m.name}>
                <td>{m.name}{m.required ? <span className="req" title="Required">required</span> : null}</td>
                <td className="type">{typeParts(m.type)}</td>
                <td className="type">{m.default ?? '–'}</td>
                <td className="doc">{m.doc ? md(m.doc) : <span className="muted">–</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {entry.extends ? (
        <p className="muted small">
          Also takes every prop of React Aria’s <code className="inline">{entry.extends}</code> except <code className="inline">className</code>, <code className="inline">style</code> and <code className="inline">children</code>, which are set above. Event handlers such as <code className="inline">onPress</code> are listed there.
        </p>
      ) : null}
    </>
  );
}

function CardLink({ page }: { page: Page }) {
  return (
    <NextLink href={`/components/${page.id}`} className="card-link pr-haze">
      <strong>{page.name}</strong>
      <span className="desc">{page.anatomy}</span>
    </NextLink>
  );
}

function Examples({ page, doc, listed }: { page: Page; doc: DocModule | undefined; listed: DocModule['examples'] }) {
  if (!doc) {
    return (
      <div className="planned-note pr-haze">
        <h2 id="examples" className="flush-top">Examples</h2>
        <p>This page is generated from the catalogue. Its demos have not been written yet; each one becomes an example here, with its source, when it is added under <code className="inline">apps/docs/app/_demos/{page.id}/</code>.</p>
        <p className="muted">Written out in full so far: <NextLink href="/components/button">Button</NextLink>, <NextLink href="/components/tabs">Tabs</NextLink> and <NextLink href="/components/radio-group">Radio group</NextLink>.</p>
      </div>
    );
  }
  return (
    <>
      <Prose>
        <h2 id="when-to-use">When to use</h2>
        <p>{doc.choose.prefer}</p>
        <ul>
          {doc.choose.instead.map((i) => {
            const target = pageById.get(i.id);
            return <li key={i.id}>Use {target ? <NextLink href={`/components/${i.id}`}>{target.name}</NextLink> : i.id} when {i.when}</li>;
          })}
        </ul>
      </Prose>
      {listed.map((ex) => (
        <section key={ex.id} aria-labelledby={ex.id}>
          <Prose>
            <h2 id={ex.id}>{ex.title}</h2>
            {ex.body ? <p>{ex.body}</p> : null}
          </Prose>
          <DemoFrame id={`${page.id}-${ex.id}`} title={ex.title} source={demoSource(ex.file)} align={ex.align ?? 'center'} filename={ex.file.split('/')[1]}>
            <Demo file={ex.file} />
          </DemoFrame>
        </section>
      ))}
      <Prose>
        <h2 id="motion">Motion</h2>
        <p>Played by the component itself. Use it; the right-hand copy runs at a quarter speed. Both follow reduced motion.</p>
      </Prose>
      {doc.motion.map((m) => <MotionCard key={m.recipe} recipeId={m.recipe} marks={m.marks} live={m.live} />)}
    </>
  );
}

function Accessibility({ page, doc }: { page: Page; doc: DocModule | undefined }) {
  return (
    <>
      <Prose>
        <h2 id="roles">Roles</h2>
        <p>{doc?.a11y.roles ?? page.semantics}</p>
      </Prose>
      {doc ? (
        <>
          <Prose><h2 id="keyboard">Keyboard</h2></Prose>
          <div className="table-shell pr-haze">
            <table className="props-table">
              <thead><tr><th scope="col">Keys</th><th scope="col">Does</th></tr></thead>
              <tbody>
                {doc.a11y.keys.map(([keys, does]) => (
                  <tr key={keys.join()}><td>{keys.map((k) => <Kbd key={k}>{k}</Kbd>)}</td><td className="doc">{does}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <Prose>
            <h2 id="notes">Behaviour</h2>
            <ul>{doc.a11y.notes.map((n) => <li key={n}>{n}</li>)}</ul>
          </Prose>
        </>
      ) : null}
    </>
  );
}

export default async function ComponentPage({ params }: { params: Promise<{ id: string }> }) {
  const page = pageById.get((await params).id);
  if (!page || page.section !== 'components') notFound();
  const doc = DOCS[page.id];
  const family = FAMILIES[page.id];
  const names = doc?.imports ?? [exportFor(page.name)].filter((n): n is string => !!n);
  const importLine = names.length ? `import { ${names.join(', ')} } from '@prismata/react';` : null;
  const propsEntries = propsFor(doc?.props ?? names[0] ?? '');
  /* With no playground, the first example is the hero and is not repeated in
     the Examples tab. */
  const heroExample = !doc?.playground && doc ? doc.examples[0] : undefined;
  const listed = doc ? (heroExample ? doc.examples.slice(1) : doc.examples) : [];
  const index = componentPages.findIndex((p) => p.id === page.id);
  const prev = componentPages[index - 1];
  const next = componentPages[index + 1];
  const related: Page[] = doc
    ? doc.related.map((id) => pageById.get(id)).filter((p): p is Page => !!p)
    : componentPages.filter((p) => p.category === page.category && p.id !== page.id).slice(0, 4);

  const propsPanel: ReactNode = propsEntries.length ? (
    <>
      <p className="section-intro">Generated from the TypeScript source{propsEntries[0]?.file ? <> (<code className="inline">{propsEntries[0].file}</code>)</> : null}. Defaults are read from the component.</p>
      {propsEntries.map((e) => <PropsTable key={e.name} entry={e} />)}
    </>
  ) : <p className="planned-note pr-haze">This component’s props table is not generated yet. Its types are in the package’s declarations.</p>;

  return (
    <article className="page component-page">
      <Breadcrumb items={[['Components', '/components'], [page.categoryName, `/components#${page.category}`], [page.name]]} />
      <h1 className="page-title">{page.name}</h1>
      <p className="lead">{doc?.lead ?? page.anatomy}</p>

      <dl className="facts">
        {importLine ? (
          <>
            <dt>Import</dt>
            <dd>
              <code className="import-line pr-haze flat sunken">{importLine}</code>
              <CopyButton value={importLine} label="Copy the import" />
            </dd>
          </>
        ) : null}
        <dt>Made of</dt>
        <dd><SurfaceChips ids={page.surface} />{page.surface.includes('none') ? <span className="muted">No material of its own</span> : null}</dd>
        <dt>States</dt>
        <dd className="state-list">{page.states.join(', ')}</dd>
        {family ? (
          <>
            <dt>Includes</dt>
            <dd>{page.members.map((m) => <span key={m.id} className="chip-link">{m.name}</span>)}<span className="muted small">{family.reason}</span></dd>
          </>
        ) : null}
        <dt>Source</dt>
        <dd>
          <a className="chip-link" href="https://github.com/boomerbowser/prismata-react/tree/main/src/components" target="_blank" rel="noreferrer"><Icon name="code" size={14} /> GitHub</a>
        </dd>
      </dl>

      {doc?.playground ? <Playground id={page.id} /> : heroExample ? (
        <>
          {heroExample.body ? <p className="hero-note">{heroExample.body}</p> : null}
          <DemoFrame id={`${page.id}-${heroExample.id}`} title={heroExample.title} source={demoSource(heroExample.file)} align={heroExample.align ?? 'center'} codeLines={6} filename={heroExample.file.split('/')[1]}>
            <Demo file={heroExample.file} />
          </DemoFrame>
        </>
      ) : null}

      <Tabs
        className="page-tabs"
        label={`${page.name} documentation`}
        items={[
          { id: 'examples', label: 'Examples', content: <Examples page={page} doc={doc} listed={listed} /> },
          { id: 'props', label: 'Props', content: propsPanel },
          { id: 'accessibility', label: 'Accessibility', content: <Accessibility page={page} doc={doc} /> },
        ]}
      />

      <h2 id="related">Related</h2>
      <div className="related">
        {related.map((p) => <CardLink key={p.id} page={p} />)}
      </div>
      <nav className="prev-next" aria-label="Previous and next component">
        {prev ? <NextLink href={`/components/${prev.id}`} className="card-link"><span className="muted">Previous</span><strong>{prev.name}</strong></NextLink> : <span />}
        {next ? <NextLink href={`/components/${next.id}`} className="card-link next"><span className="muted">Next</span><strong>{next.name}</strong></NextLink> : <span />}
      </nav>
    </article>
  );
}
