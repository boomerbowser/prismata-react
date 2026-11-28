/* Parts shared by the generated pages: breadcrumbs, surface chips, and inline
 * code in prose read from source comments. Server components. */
import NextLink from 'next/link';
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

