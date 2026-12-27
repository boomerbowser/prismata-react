'use client';

/* The site frame (design/docs-site, the frame of every board): a Frost header
 * that floats over the page, the section navigation, the page, its contents or
 * the theme panel beside it, and the footer.
 *
 * Under 1180px the sections and their navigation fold into a menu. On a phone
 * the theme and the light switch move into it too. */
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button, CommandPalette, IconButton, SkipLink, TableOfContents, useHeadingInView } from '@prismata/react';
import { Icon } from './Icon';
import { Entry, SectionNav } from './Nav';
import { ThemePanel, useEnvPanel } from './EnvPanel';
import { useSiteEnv } from './env';
import { useMedia } from './useMedia';
import { useSheet } from './useSheet';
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
const WIDE_PAGES = new Set(['/', '/components', '/blocks', '/surfaces', '/platforms', '/libraries']);
const WIDE = (path: string) => WIDE_PAGES.has(path);

export function Logo() {
  return (
    <NextLink href="/" className="logo" aria-label="Prismata React, home">
      <Icon name="prismata" size={24} className="logo-mark" />
      <span>Prismata React</span>
    </NextLink>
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
        const hs = [...el.querySelectorAll<HTMLElement>('h2[id], h3[id]')].filter((h) => !h.closest('[data-toc-skip], .example-ground, [hidden], [inert]'));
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

/* The search index is its own chunk, fetched when the reader reaches for
   search rather than with every page. */
function useSearchIndex() {
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const load = useCallback(() => {
    import('../../lib/search.generated.json').then((m) => setEntries(m.default), () => { /* offline: the next try loads it */ });
  }, []);
  return { entries, load };
}

/* The menu: a Frost sheet under the header. Every section, with the pages of the
   one being read under it. */
function Menu({ open, onClose, section, groups, path, children }: {
  open: boolean; onClose: () => void; section: SectionId | null; groups: NavGroup[]; path: string; children: ReactNode;
}) {
  const { rendered, ref } = useSheet(open);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e: PointerEvent) => {
      const at = e.target as Element;
      if (!ref.current?.contains(at) && !at.closest('#menu-button')) onClose();
    };
    addEventListener('pointerdown', away);
    return () => removeEventListener('pointerdown', away);
  }, [open, onClose, ref]);
  if (!rendered) return null;
  return (
    <div
      id="site-menu" ref={ref as never} tabIndex={-1} className="site-menu pr-frost pr-scroll-frost"
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
    >
      <nav aria-label="Sections">
        {SECTIONS.map((s) => (
          <div key={s.id} className="menu-section">
            <Entry href={s.to} current={section === s.id} className="menu-entry" onNavigate={onClose}>{s.label}</Entry>
            {section === s.id && groups.length ? (
              <div className="menu-pages">
                <SectionNav section={s.id} groups={groups} path={path} idPrefix="menu" filterable={false} onNavigate={onClose} />
              </div>
            ) : null}
          </div>
        ))}
      </nav>
      {children}
    </div>
  );
}

const GITHUB = 'https://github.com/boomerbowser';
const DOORS = [
  { label: 'GitHub', href: `${GITHUB}/prismata-react` },
  { label: 'npm', href: 'https://www.npmjs.com/package/@prismata/react' },
  { label: 'llms.txt', href: '/llms.txt' },
  { label: 'Prismata', href: `${GITHUB}/prismata-preview` },
];

function Footer({ version }: { version: string }) {
  return (
    <footer className="site-footer pr-frost">
      <div>
        <p className="footer-name">Prismata React</p>
        <p className="footer-line">Version <span className="ltr">{version}</span>. Code is MIT. Documentation is CC BY 4.0.</p>
      </div>
      <nav className="footer-doors" aria-label="Elsewhere">
        {DOORS.map((d) => (
          <a key={d.label} href={d.href} className="pr-button quiet" {...(d.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
            <span className="pr-button-face">{d.label}{d.href.startsWith('http') ? <span className="visually-hidden"> (opens in a new tab)</span> : null}</span>
          </a>
        ))}
      </nav>
    </footer>
  );
}

export function Shell({ children, version }: { children: ReactNode; version: string }) {
  const path = usePath();
  const router = useRouter();
  const section = sectionOf(path);
  const groups = section ? NAV[section] ?? [] : [];
  const wide = WIDE(path) || !groups.length;
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const [searchOpen, setSearchOpen] = useState(false);
  const { entries: searchEntries, load: loadSearch } = useSearchIndex();
  const openSearch = useCallback(() => { loadSearch(); setSearchOpen(true); }, [loadSearch]);
  const { open: themeOpen, setOpen: setThemeOpen, target, openFor } = useEnvPanel();
  const { env, set } = useSiteEnv();
  const mainRef = useRef<HTMLElement>(null);
  const toc = useToc(path, mainRef);
  const systemDark = useMedia('(prefers-color-scheme: dark)');
  const folds = useMedia('(max-width: 1179px)');
  const dark = env.mode === 'dark' || (env.mode === 'system' && systemDark);
  const forSite = themeOpen && target.kind === 'site';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [openSearch]);

  /* A window made wide enough for the sections has no menu button to close it. */
  useEffect(() => { if (!folds) setMenuOpen(false); }, [folds]);

  /* A new page has none of the old page's examples, so a panel aimed at one
     goes back to the site; where it covers the page, it closes. The entry being
     read is brought into a long list's view, without moving the page. */
  useEffect(() => {
    setMenuOpen(false);
    setTimeout(() => {
      const nav = document.querySelector<HTMLElement>('.site-nav');
      const at = nav?.querySelector('[aria-current="page"]')?.getBoundingClientRect();
      const box = nav?.getBoundingClientRect();
      if (nav && at && box && (at.top < box.top + 24 || at.bottom > box.bottom - 24)) nav.scrollTop += at.top - box.top - box.height / 3;
    }, 0);
    if (target.kind === 'demo') openFor({ kind: 'site' });
    if (target.kind === 'demo' || matchMedia('(max-width: 1279px)').matches) setThemeOpen(false);
  }, [path]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleMode = () => set({ mode: dark ? 'light' : 'dark' });
  const toggleTheme = () => (forSite ? setThemeOpen(false) : openFor({ kind: 'site' }));

  return (
    <div className="site" data-layout={wide ? 'wide' : 'page'} data-theme-open={themeOpen}>
      <SkipLink targetId="main">Skip to content</SkipLink>
      <header className="site-header pr-frost">
        <Logo />
        <nav className="site-sections" aria-label="Sections">
          {SECTIONS.map((s) => <Entry key={s.id} href={s.to} current={section === s.id} className="section-link">{s.label}</Entry>)}
        </nav>
        <div className="site-tools">
          {/* A span carries the two hover and focus listeners: the index starts loading before the press. */}
          <span className="tool-search" onPointerEnter={loadSearch} onFocus={loadSearch}>
            <Button onPress={openSearch} aria-label="Search the documentation" aria-keyshortcuts="Meta+K Control+K"><Icon name="search" size={16} /> Search</Button>
          </span>
          <span className="tool-search-phone" onPointerEnter={loadSearch} onFocus={loadSearch}>
            <IconButton label="Search the documentation" icon={<Icon name="search" size={24} />} variant="quiet" onPress={openSearch} />
          </span>
          <span className="tool-theme">
            <IconButton label="Theme" icon={<Icon name="colour" size={24} />} variant="quiet" aria-controls="theme-panel" aria-expanded={forSite} onPress={toggleTheme} />
          </span>
          <span className="tool-mode">
            <IconButton label={dark ? 'Use light' : 'Use dark'} icon={<Icon name={dark ? 'sun' : 'moon'} size={24} />} variant="quiet" onPress={toggleMode} />
          </span>
          <span className="tool-menu">
            <IconButton id="menu-button" label="Menu" icon={<Icon name={menuOpen ? 'close' : 'bars'} size={24} />} variant="quiet" aria-controls="site-menu" aria-expanded={menuOpen} onPress={() => setMenuOpen(!menuOpen)} />
          </span>
        </div>
      </header>

      <Menu open={menuOpen} onClose={closeMenu} section={section} groups={groups} path={path}>
        <div className="menu-tools">
          <Button onPress={() => { closeMenu(); openFor({ kind: 'site' }); }}><Icon name="colour" /> Theme</Button>
          <Button onPress={toggleMode}><Icon name={dark ? 'sun' : 'moon'} /> {dark ? 'Light' : 'Dark'}</Button>
        </div>
      </Menu>

      {!wide && section ? (
        /* The area is a box of its own: a sticky grid item is held by the whole
           grid, so the panel would slide under the footer. */
        <div className="site-nav-area">
          <nav className="site-nav pr-frost pr-scroll-frost" aria-label={SECTIONS.find((s) => s.id === section)!.label}>
            <SectionNav section={section} groups={groups} path={path} idPrefix="nav" />
          </nav>
        </div>
      ) : null}

      <main id="main" ref={mainRef} className="site-main" tabIndex={-1}>{children}</main>

      <div className="site-side">
        {themeOpen || wide ? null : <OnThisPage entries={toc} />}
        <ThemePanel />
      </div>

      <Footer version={version} />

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
