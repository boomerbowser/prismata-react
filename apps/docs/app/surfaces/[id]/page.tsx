/* A surface's page. The rule that removes the proposal's redundancy: a
 * recipe's values appear once, here. A variant lists only what it changes from
 * the base. Component pages link here and never restate the recipe; this page
 * links back to them as a compact list, not a second description of each. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { MODES, describeBranch, surface, surfaces, type Recipe } from '../../../lib/prismata';
import { componentCategories, wornBy, type Page } from '../../../lib/site';
import { Breadcrumb, md } from '../../../lib/page-parts';
import { Command } from '../../_site/Command';
import { TablePanel } from '../../_site/TablePanel';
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

const Links = ({ pages }: { pages: Page[] }) => (
  <ul className="link-run">{pages.map((p) => <li key={p.id}><NextLink href={`/${p.section}/${p.id}`}>{p.name}</NextLink></li>)}</ul>
);

/* Core's own words for these two are about how the overlay is painted. */
const LEADS: Record<string, string> = {
  overlay: 'Sits between a dialog, a drawer or a sheet and the page behind it. A theme chooses which of the five it is.',
  mirage: 'The overlay’s old class. It still works, and draws the same thing. Use `.pr-overlay` in new code.',
};

export default async function SurfacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { recipe, vocabulary } = surface(id);
  const variants = Object.entries(recipe.also ?? {}) as [string, WithExtras][];
  const worn = wornBy(id);
  const groups = [...componentCategories.map((c) => ({ name: c.name, pages: worn.filter((p) => p.category === c.id) })), { name: 'Blocks', pages: worn.filter((p) => p.section === 'blocks') }].filter((g) => g.pages.length);
  const rows = FIELDS.filter(([k]) => recipe[k] != null);
  const hasFor = variants.some(([sel]) => vocabulary.partial?.[sel]);

  return (
    <article className="page">
      <Breadcrumb items={[['Surfaces', '/surfaces'], [recipe.name]]} />
      <h1 className="page-title">{recipe.name}</h1>
      <p className="lead">{md(LEADS[id] ?? vocabulary.use.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.'))}</p>
      {recipe.selector ? <div className="page-actions"><Command line={recipe.selector} copies="Copy the selector" /></div> : null}

      <section className="page-section step" aria-label="Specimen">
        <SurfaceSpecimen id={id} name={recipe.name} materials={recipe.materials} base={recipe.selector} variants={variants.map(([s]) => s)} />
      </section>

      {/* A surface applied by element, such as the selection control, has no
          declarations of its own: each element's are under Variants. An empty
          table under a Recipe heading read as a page that failed to load. */}
      {rows.length || recipe.haze ? (
        <section className="page-section step" aria-labelledby="recipe">
          <h2 id="recipe">Recipe</h2>
          <TablePanel label="Recipe">
            <tbody>
              {recipe.materials.length ? <tr><th scope="row">Made of</th><td>{recipe.materials.join(' and ')}</td></tr> : null}
              {rows.map(([k, label]) => <tr key={k}><th scope="row">{label}</th><td className="css"><code>{String(recipe[k])}</code></td></tr>)}
              {recipe.haze ? <tr><th scope="row">Reading fill</th><td className="css"><code>{`${recipe.haze.layer}: ${recipe.haze.fill}, inset ${recipe.haze.inset}, feather ${recipe.haze.feather}`}</code></td></tr> : null}
            </tbody>
          </TablePanel>
        </section>
      ) : null}

      {variants.length ? (
        <section className="page-section step" aria-labelledby="variants">
          <h2 id="variants">Variants</h2>
          <p>{rows.length || recipe.haze ? 'Only what each one changes from the recipe above.' : 'What each selector sets.'}</p>
          <TablePanel label="Variants">
            <thead><tr><th scope="col">Selector</th><th scope="col">Changes</th>{hasFor ? <th scope="col">For</th> : null}</tr></thead>
            <tbody>
              {variants.map(([sel, v]) => {
                const d = diff(recipe as WithExtras, v);
                const why = vocabulary.partial?.[sel];
                return (
                  <tr key={sel}>
                    <th scope="row"><code>{sel}</code></th>
                    <td className="css">{d.length ? d.map(([k, val]) => <div key={k}>{k}: <code>{val}</code></div>) : 'Selector only'}</td>
                    {hasFor ? <td>{why ? md(why.split('. ')[0]!) : null}</td> : null}
                  </tr>
                );
              })}
            </tbody>
          </TablePanel>
        </section>
      ) : null}

      <section className="page-section step" aria-labelledby="fallbacks">
        <h2 id="fallbacks">Fallbacks</h2>
        <p>What it becomes when a reader, a product or a browser asks for less.</p>
        <TablePanel label="Fallbacks">
          <tbody>
            {MODES.map(({ key, label }) => <tr key={key}><th scope="row">{label}</th><td className="css">{recipe.fallbacks?.[key] ? <code>{describeBranch(recipe.fallbacks[key])}</code> : 'Unchanged'}</td></tr>)}
          </tbody>
        </TablePanel>
      </section>

      {groups.length ? (
        <section className="page-section step" aria-labelledby="worn-by">
          <h2 id="worn-by">Worn by</h2>
          <TablePanel label="Worn by">
            <tbody>{groups.map((g) => <tr key={g.name}><th scope="row">{g.name}</th><td><Links pages={g.pages} /></td></tr>)}</tbody>
          </TablePanel>
        </section>
      ) : null}
    </article>
  );
}
