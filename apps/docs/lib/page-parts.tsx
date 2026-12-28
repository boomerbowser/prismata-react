/* Parts shared by the generated pages: breadcrumbs, surface chips, and inline
 * code in prose read from source comments. Server components. */
import type { ReactNode } from 'react';
import NextLink from 'next/link';
import type { PropsEntry } from './props';
import { surfaceName, type Page } from './site';
import { Icon } from '../app/_site/Icon';
import { TablePanel } from '../app/_site/TablePanel';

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

/* The pages before and after this one, in its section's order. */
export function Pager({ pages, id, what }: { pages: Page[]; id: string; what: string }) {
  const at = pages.findIndex((p) => p.id === id);
  const prev = pages[at - 1];
  const next = pages[at + 1];
  return (
    <nav className="pager" aria-label={`Previous and next ${what}`}>
      {prev ? <NextLink href={`/${prev.section}/${prev.id}`} className="pr-button quiet" rel="prev"><span className="pr-button-face"><span className="visually-hidden">Previous: </span><Icon name="chevron-right" size={16} className="pager-back" /> {prev.name}</span></NextLink> : <span />}
      {next ? <NextLink href={`/${next.section}/${next.id}`} className="pr-button quiet" rel="next"><span className="pr-button-face"><span className="visually-hidden">Next: </span>{next.name} <Icon name="chevron-right" size={16} className="pager-on" /></span></NextLink> : null}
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

/* A union breaks between its values, never inside one. */
const typeParts = (type: string) => type.split(/\s*\|\s*/).map((t, i) => <span key={i}>{i ? ' | ' : ''}<span className="type-part">{t}</span></span>);

/* "ButtonProps" is a type's name. A reader looks for "Button props". */
const heading = (name: string) => (name.endsWith('Props') ? `${name.slice(0, -5)} props` : name);

export function PropsTable({ entry }: { entry: PropsEntry }) {
  if (!entry.members) return null;
  const title = heading(entry.name);
  return (
    <section className="page-section" aria-labelledby={`props-${entry.name}`}>
      <h2 id={`props-${entry.name}`}>{title}</h2>
      <p className="muted">
        Read from the source.
        {entry.extends ? <> It also takes the props of React Aria’s own <code className="inline">{entry.extends.replace(/^Aria|Props$/g, '')}</code>, event handlers such as <code className="inline">onPress</code> among them.</> : null}
      </p>
      <TablePanel label={title}>
        <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">What it does</th></tr></thead>
        <tbody>
          {entry.members.map((m) => (
            <tr key={m.name}>
              <th scope="row"><code>{m.name}</code>{m.required ? <span className="required">Required</span> : null}</th>
              <td className="type"><code>{typeParts(m.type)}</code></td>
              <td className="type">{m.default ? <code>{m.default}</code> : null}</td>
              <td>{m.doc ? md(m.doc) : null}</td>
            </tr>
          ))}
        </tbody>
      </TablePanel>
    </section>
  );
}
