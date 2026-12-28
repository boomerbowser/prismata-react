'use client';

/* The head of an index page and its field. Typing a name shows what matches in
 * place of the tiles; an empty field brings them back. The names come with the
 * site's search index, fetched when the reader reaches for the field. */
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { SearchInput } from '@prismata/react';
import { TablePanel } from './TablePanel';
import type { SearchEntry } from '../../lib/site';

const NO_GROUPS: string[] = [];

export function Find({ title, one, section, lead, groups = NO_GROUPS, children }: {
  title: string;
  /** What it finds, in the singular: "component". */
  one: string;
  /** The first part of the addresses it searches. */
  section: 'components' | 'blocks';
  lead: ReactNode;
  /** Parts of the section that have pages of their own, and were once places on this one. */
  groups?: string[];
  children: ReactNode;
}) {
  const router = useRouter();
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [query, setQuery] = useState('');
  const load = useCallback(() => {
    import('../../lib/search.generated.json').then((m) => setEntries((m.default as SearchEntry[]).filter((e) => e.to.startsWith(`/${section}/`))), () => { /* offline: the next try loads it */ });
  }, [section]);

  /* A category used to be a place on this page. A link kept from then still opens it. */
  useEffect(() => {
    const id = location.hash.slice(1);
    if (groups.includes(id)) router.replace(`/${section}/${id}`);
  }, [groups, section, router]);

  const text = query.trim().toLowerCase();
  const found = text && entries
    ? entries.filter((e) => e.label.toLowerCase().includes(text))
      /* Names that start with what was typed come first. */
      .sort((a, b) => Number(b.label.toLowerCase().startsWith(text)) - Number(a.label.toLowerCase().startsWith(text)))
    : null;

  return (
    <div className="index">
      <header className="index-head">
        <h1 className="page-title">{title}</h1>
        <p className="lead">{lead}</p>
        <div className="index-find" onFocus={entries ? undefined : load}>
          <SearchInput label={`Find a ${one}`} placeholder={`Find a ${one}`} value={query} onChange={setQuery} />
        </div>
      </header>
      <p className="visually-hidden" role="status">{found ? `${found.length} ${one}${found.length === 1 ? '' : 's'} found` : ''}</p>
      {found?.length ? (
        <TablePanel label={`${title} found`}>
          <thead><tr><th scope="col">{one.charAt(0).toUpperCase() + one.slice(1)}</th><th scope="col">What it’s for</th></tr></thead>
          <tbody>
            {found.map((e) => (
              <tr key={e.id}>
                <th scope="row"><NextLink href={e.to}>{e.label}</NextLink></th>
                <td>{e.description}</td>
              </tr>
            ))}
          </tbody>
        </TablePanel>
      ) : null}
      {found && !found.length ? <p className="index-none">Nothing is called “{query.trim()}”.</p> : null}
      <div hidden={!!found}>{children}</div>
    </div>
  );
}
