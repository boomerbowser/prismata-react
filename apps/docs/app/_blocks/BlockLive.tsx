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
import { Icon } from '../_site/Icon';

const VIEWPORTS = { desktop: '100%', tablet: '768px', phone: '390px' } as const;
const frameSrc = (id: string, env: Env) => `/frame/blocks/${id}/?e=${encodeURIComponent(JSON.stringify(env))}`;

export function BlockPreview({ id, name, height }: { id: string; name: string; height: number }) {
  const [vp, setVp] = useState<keyof typeof VIEWPORTS>('desktop');
  const { env, detached } = useDemoEnv(`block-${id}`);
  const { openFor } = useEnvPanel();
  const src = frameSrc(id, env);
  return (
    <figure className="demo block-preview" aria-label={`${name} preview`}>
      <figcaption className="demo-bar">
        <SegmentedControl label="Preview width" labelHidden value={vp} onChange={(v) => setVp(v as keyof typeof VIEWPORTS)}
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
        <iframe key={src} title={`${name} preview, ${vp}`} src={src} style={{ inlineSize: VIEWPORTS[vp], blockSize: height }} />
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
  return (
    <div className="thumb" ref={box} aria-hidden="true">
      <iframe tabIndex={-1} title="" loading="lazy" src={frameSrc(id, env)}
        style={{ inlineSize: 1100, blockSize: Math.max(height, 688), transform: `scale(${scale})` }} />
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
      {ownsMain ? (
        <div ref={main as never} className="block-frame-inner">
          {ownHeading ? null : <h1 className="visually-hidden">{title}</h1>}
          {children}
        </div>
      ) : (
        <main ref={main} className="block-frame-inner">
          {ownHeading ? null : <h1 className="visually-hidden">{title}</h1>}
          {children}
        </main>
      )}
    </EnvScope>
  );
}
