/* One category: every page in it, with what each is for. The tiles on the
 * components index open these. */
import NextLink from 'next/link';
import type { componentCategories } from '../../lib/site';
import { Breadcrumb } from '../../lib/page-parts';
import { TablePanel } from '../_site/TablePanel';
import { DOCS } from './pages.generated';

export function CategoryPage({ category }: { category: (typeof componentCategories)[number] }) {
  return (
    <article className="page">
      <Breadcrumb items={[['Components', '/components'], [category.name]]} />
      <h1 className="page-title">{category.name}</h1>
      <p className="lead">{category.line}</p>
      <div className="category-table">
        <TablePanel label={category.name}>
          <thead><tr><th scope="col">Component</th><th scope="col">What it’s for</th></tr></thead>
          <tbody>
            {category.pages.map((p) => (
              <tr key={p.id}>
                <th scope="row"><NextLink href={`/components/${p.id}`}>{p.name}</NextLink></th>
                <td>
                  {DOCS[p.id]?.lead ?? p.anatomy}
                  {p.members.length ? <span className="table-with">With {p.members.map((m) => m.name).join(', ')}</span> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </TablePanel>
      </div>
    </article>
  );
}
