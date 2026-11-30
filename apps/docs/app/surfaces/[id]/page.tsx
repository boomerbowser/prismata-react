/* A surface's page. The rule that removes the proposal's redundancy: a
 * recipe's values appear once, here. A variant lists only what it changes from
 * the base. Component pages link here and never restate the recipe; this page
 * links back to them as a compact list, not a second description of each. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { CopyButton } from '@prismata/react';
import { MODES, describeBranch, surface, surfaces, type Recipe } from '../../../lib/prismata';
import { componentCategories, wornBy } from '../../../lib/site';
import { Breadcrumb, md } from '../../../lib/page-parts';
import { SurfaceSpecimen } from '../../_surfaces/SurfaceSpecimen';

export const dynamicParams = false;
export function generateStaticParams() {
  return surfaces.filter((s) => s.id !== 'none').map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return { title: surface((await params).id).recipe.name };
}

const FIELDS: [keyof Recipe, string][] = [
  ['fill', 'Fill'], ['blur', 'Backdrop blur'], ['saturation', 'Saturation'], ['rim', 'Rim'],
  ['shadow', 'Shadow'], ['radius', 'Radius'], ['padding', 'Padding'], ['feather', 'Feather'],
];

type WithExtras = Recipe & { extras?: Record<string, string> };

/* What a variant changes from the base, and nothing else. */
function diff(base: WithExtras, variant: WithExtras): [string, string][] {
  const out: [string, string][] = [];
  for (const [k, label] of FIELDS) if (variant[k] !== base[k]) out.push([label, variant[k] == null ? 'none' : String(variant[k])]);
  const ex = variant.extras ?? {};
  const bx = base.extras ?? {};
  for (const k of Object.keys(ex)) if (ex[k] !== bx[k]) out.push([k, ex[k]!]);
  if (JSON.stringify(variant.layers ?? {}) !== JSON.stringify(base.layers ?? {})) out.push(['Layers', Object.keys(variant.layers ?? {}).join(', ') || 'none']);
  return out;
}

export default async function SurfacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { recipe, vocabulary } = surface(id);
  const variants = Object.entries(recipe.also ?? {}) as [string, WithExtras][];
  const worn = wornBy(id);
  const rows = FIELDS.filter(([k]) => recipe[k] != null);
  const hasFor = variants.some(([sel]) => vocabulary.partial?.[sel]);

  return (
    <article className="page">
      <Breadcrumb items={[['Surfaces', '/surfaces'], [recipe.name]]} />
      <h1 className="page-title">{recipe.name}</h1>
      <p className="lead">{md(vocabulary.use.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.'))}</p>
      <dl className="facts">
        <dt>Class</dt>
        <dd>{recipe.selector ? <><code className="import-line pr-haze flat sunken">{recipe.selector}</code><CopyButton value={recipe.selector} label="Copy the selector" /></> : '–'}</dd>
        <dt>Materials</dt>
        <dd>{recipe.materials.join(', ') || 'None'}</dd>
        <dt>Worn by</dt>
        <dd>{worn.length} {worn.length === 1 ? 'component' : 'components'}</dd>
      </dl>

      <SurfaceSpecimen name={recipe.name} base={recipe.selector} variants={variants.map(([s]) => s)} />

      {/* A surface applied by element, such as the selection control, has no
          declarations of its own: each element's are under Variants. An empty
          table under a Recipe heading read as a page that failed to load. */}
      {rows.length || recipe.haze ? (
        <>
          <h2 id="recipe">Recipe</h2>
          <div className="table-shell pr-haze">
            <table className="props-table recipe-table">
              <tbody>
                {rows.map(([k, label]) => <tr key={k}><th scope="row">{label}</th><td className="type">{String(recipe[k])}</td></tr>)}
                {recipe.haze ? <tr><th scope="row">Reading fill</th><td className="type">{`${recipe.haze.layer}: ${recipe.haze.fill}, inset ${recipe.haze.inset}, feather ${recipe.haze.feather}`}</td></tr> : null}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      {variants.length ? (
        <>
          <h2 id="variants">Variants</h2>
          <p className="section-intro">{rows.length || recipe.haze ? 'Only what each variant changes from the recipe above.' : 'What each selector sets.'}</p>
          <div className="table-shell pr-haze">
            <table className="props-table">
              <thead><tr><th scope="col">Selector</th><th scope="col">Changes</th>{hasFor ? <th scope="col">For</th> : null}</tr></thead>
              <tbody>
                {variants.map(([sel, v]) => {
                  const d = diff(recipe as WithExtras, v);
                  const why = vocabulary.partial?.[sel];
                  return (
                    <tr key={sel}>
                      <td>{sel.replace(recipe.selector ?? '', '') || sel}</td>
                      <td className="type">{d.length ? d.map(([k, val]) => <div key={k}><span className="muted">{k}</span> {val}</div>) : 'Selector only'}</td>
                      {hasFor ? <td className="doc">{why ? md(why.split('. ')[0]!) : '–'}</td> : null}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      <h2 id="fallbacks">Fallbacks</h2>
      <div className="table-shell pr-haze">
        <table className="props-table">
          <tbody>
            {MODES.map(({ key, label }) => <tr key={key}><th scope="row">{label}</th><td className="type">{describeBranch(recipe.fallbacks?.[key])}</td></tr>)}
          </tbody>
        </table>
      </div>

      <h2 id="worn-by">Worn by</h2>
      {componentCategories.map((c) => {
        const here = worn.filter((p) => p.category === c.id);
        return here.length ? (
          <div key={c.id} className="worn-row">
            <span className="worn-cat">{c.name}</span>
            <span className="worn-list">{here.map((p) => <NextLink key={p.id} href={`/components/${p.id}`} className="chip-link">{p.name}</NextLink>)}</span>
          </div>
        ) : null;
      })}
      {worn.some((p) => p.section === 'blocks') ? (
        <div className="worn-row">
          <span className="worn-cat">Blocks</span>
          <span className="worn-list">{worn.filter((p) => p.section === 'blocks').map((p) => <NextLink key={p.id} href={`/blocks/${p.id}`} className="chip-link">{p.name}</NextLink>)}</span>
        </div>
      ) : null}
    </article>
  );
}
