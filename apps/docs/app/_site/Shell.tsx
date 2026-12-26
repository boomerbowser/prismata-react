'use client';

/* The site frame: header, section navigation, content and the right rail.
 *
 * Sized from the benchmark study (docs-site-redesign/research): a 60px header
 * that carries the section tabs, a section nav at core's sidebar width,
 * content at core's reading width, and a rail that holds "On this page" and
 * swaps to the environment sidebar when that opens. */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Burger, CommandPalette, Drawer, IconButton, Kbd, NavLink, SkipLink, TableOfContents, TextInput, useHeadingInView,
} from '@prismata/react';
import { Icon } from './Icon';
import { EnvSidebar, useEnvPanel } from './EnvPanel';
import { changedAxes, useSiteEnv } from './env';
import navigation from '../../lib/nav.generated.json';
import type { NavGroup, NavModel, SearchEntry, SectionId } from '../../lib/site';

const NAV: NavModel = navigation;

export const SECTIONS: { id: SectionId; label: string; to: string; match: string[] }[] = [
  { id: 'start', label: 'Get started', to: '/getting-started', match: ['/getting-started'] },
  { id: 'components', label: 'Components', to: '/components', match: ['/components'] },
  { id: 'blocks', label: 'Blocks', to: '/blocks', match: ['/blocks'] },
  { id: 'surfaces', label: 'Surfaces', to: '/surfaces', match: ['/surfaces'] },
  { id: 'guides', label: 'Guides', to: '/guides/motion', match: ['/guides'] },
  { id: 'platforms', label: 'Platforms', to: '/platforms', match: ['/platforms', '/libraries'] },
];

/* Most specific match wins, so /guides/motion lights Guides. */
export function sectionOf(path: string): SectionId | null {
  let best: { id: SectionId; len: number } | null = null;
  for (const s of SECTIONS) for (const m of s.match) {
    if ((path === m || path.startsWith(`${m}/`)) && (!best || m.length > best.len)) best = { id: s.id, len: m.length };
  }
  return best?.id ?? null;
}

/* The export uses trailing slashes; the site's own paths do not. */
export const usePath = () => {
  const p = usePathname() ?? '/';
  return p.length > 1 ? p.replace(/\/$/, '') : p;
};

/* Pages laid out without side columns, centred. */
const WIDE = (path: string) => path === '/' || path === '/platforms' || path === '/libraries';

export function Logo() {
  return (
    <NextLink href="/" className="logo" aria-label="Prismata React home">
      <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
        <defs>
          <linearGradient id="logo-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--pr-primary)" />
            <stop offset="1" stopColor="var(--pr-companion, var(--pr-primary))" />
          </linearGradient>
        </defs>
        <path d="M16 2 29 9.5v13L16 30 3 22.5v-13Z" fill="url(#logo-fill)" opacity=".9" />
        <path d="M16 2v28M3 9.5l26 13M29 9.5 3 22.5" stroke="var(--pr-on-primary)" strokeOpacity=".55" strokeWidth="1.2" fill="none" />
      </svg>
      <span className="logo-word">Prismata <b>React</b></span>
    </NextLink>
  );
}

function SideNav({ groups, path, onNavigate }: { groups: NavGroup[]; path: string; onNavigate?: () => void }) {
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  return (
    <>
      {groups.map((g) => {
        const isClosed = g.collapsible && closed[g.label] && !g.items.some((i) => i.to === path);
        const id = `nav-${g.label.replace(/\W+/g, '-').toLowerCase()}`;
        return (
          <div key={g.label} className="nav-group">
            {g.collapsible ? (
              <button type="button" className="nav-label as-button pr-bare" aria-expanded={!isClosed} aria-controls={id}
                onClick={() => setClosed((c) => ({ ...c, [g.label]: !isClosed }))}>
                <span>{g.label}</span>
                <span className="nav-count">{g.items.length}</span>
              </button>
            ) : <p className="nav-label">{g.label}</p>}
            {isClosed ? null : (
              <ul id={id} className="nav-list">
                {g.items.map((i) => (
                  <li key={i.to}>
                    <NavLink href={i.to} isCurrent={i.to === path} {...(onNavigate ? { onPress: onNavigate } : {})}
                      {...(i.planned ? { trailing: <span className="planned-tag">Planned</span> } : {})}>
                      {i.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </>
  );
}

function NavPanel({ section, groups, path, componentPages, onNavigate }: {
  section: SectionId; groups: NavGroup[]; path: string; componentPages: number; onNavigate?: () => void;
}) {
  const [filter, setFilter] = useState('');
  useEffect(() => setFilter(''), [section]);
  const filtered = useMemo(() => {
    const f = filter.trim().toLowerCase();
    if (!f) return groups;
    return groups
      .map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(f) || (i.keywords ?? []).some((k) => k.includes(f))) }))
      .filter((g) => g.items.length);
  }, [groups, filter]);
  const filterable = section === 'components' || section === 'blocks' || section === 'surfaces';
  return (
    <>
      {filterable ? (
        <div className="nav-filter">
          <TextInput
            label={`Filter ${section}`}
            placeholder={section === 'components' ? `Filter ${componentPages} pages` : `Filter ${section}`}
            value={filter}
            onChange={setFilter}
          />
        </div>
      ) : null}
      <SideNav groups={filtered} path={path} {...(onNavigate ? { onNavigate } : {})} />
    </>
  );
}

function useToc(path: string, main: RefObject<HTMLElement | null>) {
  const [entries, setEntries] = useState<{ id: string; label: string; level: number }[]>([]);
  useEffect(() => {
    const el = main.current;
    if (!el) return;
    let t = 0;
    const scan = () => {
      clearTimeout(t);
      t = window.setTimeout(() => {
        const hs = [...el.querySelectorAll<HTMLElement>('h2[id], h3[id]')].filter((h) => !h.closest('[data-toc-skip], .demo-stage, [hidden], [inert]'));
        setEntries(hs.map((h) => ({ id: h.id, label: h.dataset['tocLabel'] ?? h.textContent ?? '', level: h.tagName === 'H2' ? 1 : 2 })));
      }, 60);
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'inert'] });
    return () => { mo.disconnect(); clearTimeout(t); };
  }, [path, main]);
  return entries;
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function OnThisPage({ entries }: { entries: { id: string; label: string; level: number }[] }) {
  const active = useHeadingInView(entries.map((e) => e.id), { line: 0.25 });
  if (entries.length < 2) return null;
  return (
    <TableOfContents
      entries={entries}
      activeId={active}
      onNavigate={(id) => document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })}
    />
  );
}

/* Dark when asked for, or when following a system that is dark. */
function useIsDark(mode: string) {
  const [systemDark, setSystemDark] = useState(false);
  useEffect(() => {
    const q = matchMedia('(prefers-color-scheme: dark)');
    setSystemDark(q.matches);
    const on = () => setSystemDark(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return mode === 'dark' || (mode === 'system' && systemDark);
}

/* The search index is its own chunk, fetched when the reader reaches for
   search rather than with every page. */
function useSearchIndex() {
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const load = useCallback(() => {
    import('../../lib/search.generated.json').then((m) => setEntries(m.default), () => { /* offline: the next try loads it */ });
  }, []);
  return { entries, load };
}

export function Shell({ children, version, componentPages }: { children: ReactNode; version: string; componentPages: number }) {
  const path = usePath();
  const router = useRouter();
  const section = sectionOf(path);
  const groups = section ? NAV[section] ?? [] : [];
  const hasNav = groups.length > 0;
  const wide = WIDE(path);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { entries: searchEntries, load: loadSearch } = useSearchIndex();
  const openSearch = useCallback(() => { loadSearch(); setSearchOpen(true); }, [loadSearch]);
  const { open: envOpen, setOpen: setEnvOpen, target, openFor } = useEnvPanel();
  const { env, set } = useSiteEnv();
  const mainRef = useRef<HTMLElement>(null);
  const toc = useToc(path, mainRef);
  const dark = useIsDark(env.mode);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [openSearch]);

  /* A new page has none of the old page's demos, so a sidebar aimed at one
     goes back to the site; on narrow screens, where it covers the page, it
     closes. The current entry is kept in view in a long section nav. */
  useEffect(() => {
    setMenuOpen(false);
    setTimeout(() => document.querySelector('.site-nav [aria-current="page"]')?.scrollIntoView({ block: 'nearest' }), 0);
    if (target.kind === 'demo') openFor({ kind: 'site' });
    if (target.kind === 'demo' || matchMedia('(max-width: 1280px)').matches) setEnvOpen(false);
  }, [path]); // eslint-disable-line react-hooks/exhaustive-deps

  const siteChanged = changedAxes(env).length;
  const sectionLabel = SECTIONS.find((s) => s.id === section)?.label ?? '';

  return (
    <div className="site" data-has-nav={hasNav} data-env-open={envOpen} data-wide={wide}>
      <SkipLink targetId="main">Skip to content</SkipLink>
      <header className="site-header pr-frost docked">
        <div className="header-start">
          <span className="burger-slot">
            <Burger isOpen={menuOpen} onOpenChange={setMenuOpen} label="Site navigation" controls="mobile-nav" />
          </span>
          <Logo />
          <NextLink className="version-chip" href="/getting-started" title="Prismata React is in alpha. Its API can change between alphas.">
            {version}
          </NextLink>
        </div>
        <nav className="section-tabs" aria-label="Sections">
          {SECTIONS.map((s) => (
            <NextLink key={s.id} href={s.to} className="section-tab" aria-current={section === s.id ? 'page' : undefined}>{s.label}</NextLink>
          ))}
        </nav>
        <div className="header-end">
          <button type="button" className="search-button pr-bare" onClick={openSearch} onPointerEnter={loadSearch} onFocus={loadSearch} aria-label="Search the documentation" aria-keyshortcuts="Meta+K Control+K">
            <Icon name="search" size={16} />
            <span className="search-text">Search</span>
            <span className="search-keys"><Kbd>⌘</Kbd><Kbd>K</Kbd></span>
          </button>
          <IconButton
            label={dark ? 'Use light appearance' : 'Use dark appearance'}
            icon={<Icon name={dark ? 'sun' : 'moon-star'} />}
            variant="bare"
            onPress={() => set({ mode: dark ? 'light' : 'dark' })}
          />
          <span className="env-toggle">
            <IconButton
              label={envOpen && target.kind === 'site' ? 'Close the environment' : 'Open the environment for the whole site'}
              icon={<Icon name="sliders-vertical" />}
              variant="bare"
              isSelected={envOpen}
              aria-controls="env-sidebar"
              aria-expanded={envOpen}
              onPress={() => (envOpen && target.kind === 'site' ? setEnvOpen(false) : openFor({ kind: 'site' }))}
            />
            {siteChanged ? <span className="env-badge" aria-hidden="true">{siteChanged}</span> : null}
          </span>
          <a className="icon-link" href="https://github.com/boomerbowser/prismata-react" target="_blank" rel="noreferrer" aria-label="Prismata React on GitHub (opens in a new tab)">
            <Icon name="git-branch" />
          </a>
        </div>
      </header>

      <Drawer title="Prismata React" placement="start" isOpen={menuOpen} onOpenChange={setMenuOpen} className="mobile-nav">
        <nav aria-label="Sections" className="mobile-sections">
          {SECTIONS.map((s) => (
            <NavLink key={s.id} href={s.to} isCurrent={section === s.id} onPress={() => setMenuOpen(false)}>{s.label}</NavLink>
          ))}
        </nav>
        {hasNav && section ? <NavPanel section={section} groups={groups} path={path} componentPages={componentPages} onNavigate={() => setMenuOpen(false)} /> : null}
      </Drawer>

      {hasNav && section ? (
        <nav className="site-nav pr-scroll" aria-label={`${sectionLabel} navigation`}>
          <NavPanel section={section} groups={groups} path={path} componentPages={componentPages} />
        </nav>
      ) : null}

      <main id="main" ref={mainRef} className="site-main" tabIndex={-1}>
        {children}
        <footer className="site-footer">
          <div>
            <Logo />
            <p className="muted">The React library for Prismata, Meridian’s design system. Alpha: the API can change between releases.</p>
          </div>
          <ul>
            <li><NextLink href="/getting-started">Installation</NextLink></li>
            <li><NextLink href="/components">Components</NextLink></li>
            <li><NextLink href="/blocks">Blocks</NextLink></li>
            <li><NextLink href="/platforms">Platforms</NextLink></li>
          </ul>
          <ul>
            <li><a href="https://github.com/boomerbowser/prismata-react" target="_blank" rel="noreferrer">GitHub</a></li>
            <li><a href="https://www.npmjs.com/package/@prismata/react" target="_blank" rel="noreferrer">npm</a></li>
            <li><a href="/llms.txt">llms.txt</a></li>
            <li><a href="https://github.com/boomerbowser/prismata-preview" target="_blank" rel="noreferrer">Prismata design system</a></li>
          </ul>
        </footer>
      </main>

      <aside className="site-rail" aria-label="Page tools" hidden={envOpen || undefined}>
        <OnThisPage entries={toc} />
      </aside>

      <EnvSidebar />

      <CommandPalette
        isOpen={searchOpen && searchEntries !== null}
        onOpenChange={setSearchOpen}
        label="Search the documentation"
        placeholder="Components, blocks, surfaces, guides"
        commands={(searchEntries ?? []).map((e) => ({ id: e.id, label: e.label, section: e.section, ...(e.description ? { description: e.description } : {}) }))}
        onAction={(id) => {
          const hit = searchEntries?.find((e) => e.id === id);
          if (hit) router.push(hit.to);
          setSearchOpen(false);
        }}
      />
    </div>
  );
}
