'use client';

/* The live parts of the Blocks section.
 *
 * A block is previewed in an iframe, so its own breakpoints really fire at the
 * desktop, tablet and phone widths. The frame is /frame/blocks/<id>/, which
 * renders the block alone in the environment passed as `?e=`. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SegmentedControl } from '@prismata/react';
import { DEFAULT_ENV, EnvScope, useSiteEnv, type Env } from '../_site/env';
import { useDemoEnv, useEnvPanel } from '../_site/EnvPanel';
import { useFrameHeight } from '../_docs/useFrameHeight';
import { Icon } from '../_site/Icon';

const VIEWPORTS = { desktop: '100%', tablet: '768px', phone: '390px' } as const;
const frameSrc = (id: string, env: Env) => `/frame/blocks/${id}/?e=${encodeURIComponent(JSON.stringify(env))}`;

export function BlockPreview({ id, name, height }: { id: string; name: string; height: number }) {
  const [vp, setVp] = useState<keyof typeof VIEWPORTS>('desktop');
  /* A reader on a phone starts at the phone width: see FramedDemo. */
  const chosen = useRef(false);
  useEffect(() => {
    if (!chosen.current && window.matchMedia('(max-width: 640px)').matches) setVp('phone');
  }, []);
  const { env, detached } = useDemoEnv(`block-${id}`);
  const { openFor } = useEnvPanel();
  const src = frameSrc(id, env);
  const [frame, need] = useFrameHeight(`${src} ${vp}`);
  return (
    <figure className="demo block-preview" aria-label={`${name} preview`}>
      <figcaption className="demo-bar">
        <SegmentedControl label="Preview width" labelHidden value={vp} onChange={(v) => { chosen.current = true; setVp(v as keyof typeof VIEWPORTS); }}
          options={[{ value: 'desktop', label: 'Desktop' }, { value: 'tablet', label: 'Tablet' }, { value: 'phone', label: 'Phone' }]} />
        {detached ? <span className="detached-tag">Own environment</span> : null}
        <span className="demo-tools">
          <button type="button" className="pr-bare tool-link" onClick={() => openFor({ kind: 'demo', id: `block-${id}`, label: name })}>
            <Icon name="sliders" size={16} /> Environment
          </button>
          <a className="tool-link" href={src} target="_blank" rel="noreferrer"><Icon name="external-link" size={16} /> Open alone</a>
        </span>
      </figcaption>
      <div className="block-stage pr-plastic">
        <iframe ref={frame} key={src} title={`${name} preview, ${vp}`} src={src} style={{ inlineSize: VIEWPORTS[vp], blockSize: Math.max(height, need) }} />
      </div>
    </figure>
  );
}

/* A card's thumbnail: the same frame at desktop width, scaled to the card. */
export function BlockThumb({ id, height }: { id: string; height: number }) {
  const { env } = useSiteEnv();
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 1100));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  /* Each thumbnail is a whole page: a document, the library and a React root.
     The index has twenty. Loaded together they were 2MB and several hundred
     requests, and scrolling past twenty live documents dropped the page to
     about 30 frames a second on a renderer without a GPU. `loading="lazy"`
     alone still loads every frame within a few thousand pixels, which on this
     page is most of them. So a frame exists only while its card is on screen
     or about to be, and is removed again once it is well past. */
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setNear(true); return; }
    const io = new IntersectionObserver(([entry]) => setNear(entry?.isIntersecting === true), { rootMargin: '400px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className="thumb" ref={box} aria-hidden="true">
      {near ? (
        <iframe tabIndex={-1} title="" src={frameSrc(id, env)}
          style={{ inlineSize: 1100, blockSize: Math.max(height, 688), transform: `scale(${scale})` }} />
      ) : null}
    </div>
  );
}

/* The frame's content: one block, nothing else, in the environment the parent
   passed in the URL. */
export function BlockFrame({ title, ownsMain = false, children }: { title: string; ownsMain?: boolean; children: ReactNode }) {
  const [query, setQuery] = useState<string | null>(null);
  useEffect(() => setQuery(new URLSearchParams(location.search).get('e')), []);
  /* Opened alone, the frame is a page and needs a heading. Some blocks bring
     their own h1 (Auth); the rest get a visually hidden one. */
  const main = useRef<HTMLElement>(null);
  const [ownHeading, setOwnHeading] = useState(true);
  useEffect(() => setOwnHeading(!!main.current?.querySelector('h1')), []);
  const env = useMemo<Env>(() => {
    try { return { ...DEFAULT_ENV, ...(query ? JSON.parse(query) as Partial<Env> : {}) }; } catch { return DEFAULT_ENV; }
  }, [query]);
  return (
    <EnvScope env={env} className="block-frame">
      {/* Only the second branch is measured by useFrameHeight. A block that
          owns the main landmark is a whole view and fills its viewport, so a
          frame sized to it would grow with it. */}
      {ownsMain ? (
        <div ref={main as never} className="block-frame-inner">
          {ownHeading ? null : <h1 className="visually-hidden">{title}</h1>}
          {children}
        </div>
      ) : (
        <main ref={main} className="block-frame-inner" data-frame-content>
          {ownHeading ? null : <h1 className="visually-hidden">{title}</h1>}
          {children}
        </main>
      )}
    </EnvScope>
  );
}
