'use client';

/* The section navigation: a Frost panel beside the page, and the same list in
 * the menu on a tablet and a phone.
 *
 * A section with many pages folds by category, and one category is open at a
 * time, so 255 pages are thirteen rows. The category of the page being read
 * opens by itself.
 *
 * An entry is core's navigation entry. The current one is raised Haze, as the
 * boards draw it: the same link changes class, so a keyboard reader who opens a
 * page keeps focus on the entry they pressed. */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-aria-components';
import { Collapse, SearchInput } from '@prismata/react';
import { Icon } from './Icon';
import type { NavGroup, SectionId } from '../../lib/site';

export function Entry({ href, current, className = '', onNavigate, children }: {
  href: string; current: boolean; className?: string; onNavigate?: (() => void) | undefined; children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`${className} ${current ? 'entry-current pr-haze raised' : 'pr-nav-item'}`}
      {...(current ? { 'aria-current': 'page' as const } : {})}
      {...(onNavigate ? { onPress: onNavigate } : {})}
    >
      {children}
    </Link>
  );
}

const slug = (label: string) => label.replace(/\W+/g, '-').toLowerCase();

function Pages({ group, path, onNavigate }: { group: NavGroup; path: string; onNavigate?: (() => void) | undefined }) {
  return (
    <ul className="nav-list">
      {group.items.map((i) => (
        <li key={i.to}>
          <Entry href={i.to} current={i.to === path} className="nav-page" onNavigate={onNavigate}>{i.label}</Entry>
        </li>
      ))}
    </ul>
  );
}

function Category({ group, path, open, onToggle, id, onNavigate }: {
  group: NavGroup; path: string; open: boolean; onToggle: () => void; id: string; onNavigate?: (() => void) | undefined;
}) {
  return (
    <div className="nav-group">
      <button type="button" className="nav-category pr-nav-item" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        <span className="nav-category-name">{group.label}</span>
        <span className="nav-count">{group.items.length}</span>
        <Icon name="chevron" className="nav-chevron" />
      </button>
      <Collapse id={id} isExpanded={open} className="nav-pages"><Pages group={group} path={path} onNavigate={onNavigate} /></Collapse>
    </div>
  );
}

const matching = (groups: NavGroup[], text: string) => groups
  .map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(text) || (i.keywords ?? []).some((k) => k.includes(text))) }))
  .filter((g) => g.items.length);

export function SectionNav({ section, groups, path, idPrefix, filterable = true, onNavigate }: {
  section: SectionId; groups: NavGroup[]; path: string; idPrefix: string; filterable?: boolean; onNavigate?: () => void;
}) {
  const [filter, setFilter] = useState('');
  const home = groups.find((g) => g.collapsible && (g.to === path || g.items.some((i) => i.to === path)))?.label ?? null;
  const [open, setOpen] = useState(home);
  useEffect(() => { setOpen(home); setFilter(''); }, [home, section]);
  const text = filter.trim().toLowerCase();
  const shown = useMemo(() => (text ? matching(groups, text) : groups), [groups, text]);

  return (
    <>
      {filterable && (section === 'components' || section === 'blocks' || section === 'surfaces') ? (
        <SearchInput className="nav-filter" label={`Filter ${section}`} placeholder="Filter" value={filter} onChange={setFilter} />
      ) : null}
      {shown.map((g) => (g.collapsible ? (
        <Category
          key={g.label} group={g} path={path} id={`${idPrefix}-${slug(g.label)}`} onNavigate={onNavigate}
          /* A filter shows what it found, wherever it is. */
          open={text ? true : open === g.label}
          onToggle={() => setOpen(open === g.label ? null : g.label)}
        />
      ) : (
        <div key={g.label} className="nav-group">
          {/* In the menu a section's only group would repeat the section's own name. */}
          {filterable || groups.length > 1 ? <p className="nav-label">{g.label}</p> : null}
          <Pages group={g} path={path} onNavigate={onNavigate} />
        </div>
      )))}
      {text && !shown.length ? <p className="nav-none" role="status">Nothing here matches “{filter.trim()}”.</p> : null}
    </>
  );
}
