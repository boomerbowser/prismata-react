/* Parts shared by the generated pages: breadcrumbs, surface chips, and inline
 * code in prose read from source comments. Server components. */
import NextLink from 'next/link';
import type { PropsEntry } from './props';
import { surfaceName } from './site';

/* Source JSDoc uses backticks for code; render them as code. A doc that opens
   with a one-word heading sentence ("Shape.") drops it. */
export function md(text: string) {
  const t = text.replace(/^\w+\.\s+/, '');
  return t.split(/(`[^`]+`)/).map((part, i) => (part.startsWith('`') ? <code key={i} className="inline">{part.slice(1, -1)}</code> : part));
}

export function Breadcrumb({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumb">
      {items.map(([label, to], i) => (
        <span key={label} className="crumb">
          {i ? <span aria-hidden="true">/</span> : null}
          {to ? <NextLink href={to}>{label}</NextLink> : <span aria-current="page">{label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function SurfaceChips({ ids }: { ids: string[] }) {
  return (
    <>
      {ids.filter((s) => s !== 'none').map((s) => {
        const name = surfaceName.get(s);
        return name ? <NextLink key={s} href={`/surfaces/${s}`} className="chip-link">{name}</NextLink> : null;
      })}
    </>
  );
}


const typeParts = (type: string) => type.split(/\s*\|\s*/).map((t, i) => <code key={i} className="type-token">{t}</code>);

export function PropsTable({ entry }: { entry: PropsEntry }) {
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

