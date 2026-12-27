'use client';

/* The live parts of the Blocks section.
 *
 * A block is previewed in an iframe, so its own breakpoints really fire at the
 * desktop, tablet and phone widths. The frame is /frame/blocks/<id>/, which
 * renders the block alone in the environment passed as `?e=`. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { SegmentedControl } from '@prismata/react';
import { DEFAULT_ENV, EnvScope, useSiteEnv, type Env } from '../_site/env';
import { useDemoEnv } from '../_site/EnvPanel';
import { ExamplePanel, Ground, ThemeThis } from '../_site/DemoFrame';
import { useFrameHeight } from '../_docs/useFrameHeight';
import { Icon } from '../_site/Icon';

/* A tile's frame is a picture, and a block shown open (a drawer, a tour) focuses
   itself. The frame is same-origin, so that took the keyboard from the reader's
   page, in every browser, inert or not. Here, in the frame's own window, nothing
   can be focused. It has to be in place before the block mounts. */
if (typeof window !== 'undefined' && window !== window.parent && new URLSearchParams(location.search).has('tile')) {
  HTMLElement.prototype.focus = () => {};
}

/* As on a component's page: desktop is drawn at 1280px, so its wide layout
   applies, and scaled to the room there is. */
const VIEWPORTS = { desktop: 1280, tablet: 768, phone: 390 } as const;
const frameSrc = (id: string, env: Env, tile = false) => `/frame/blocks/${id}/?e=${encodeURIComponent(JSON.stringify(env))}${tile ? '&tile=1' : ''}`;

export function BlockPreview({ id, name, height }: { id: string; name: string; height: number }) {
  const [vp, setVp] = useState<keyof typeof VIEWPORTS>('desktop');
  /* A reader on a phone starts at the phone width: see FramedDemo. */
  const chosen = useRef(false);
  useEffect(() => {
    if (!chosen.current && window.matchMedia('(max-width: 640px)').matches) setVp('phone');
  }, []);
  const example = `block-${id}`;
  const { env } = useDemoEnv(example);
  const src = frameSrc(id, env);
  const [frame, need] = useFrameHeight(`${src} ${vp}`);
  const stage = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  useEffect(() => {
    const el = stage.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => setRoom(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const width = VIEWPORTS[vp];
  const scale = room > 0 && width > room ? room / width : 1;
  const tall = Math.max(height, need);
  return (
    <ExamplePanel id={example} title={`${name} preview`}>
      <div className="example-bar">
        <SegmentedControl label="Preview width" labelHidden value={vp} onChange={(v) => { chosen.current = true; setVp(v as keyof typeof VIEWPORTS); }}
          options={[{ value: 'desktop', label: 'Desktop' }, { value: 'tablet', label: 'Tablet' }, { value: 'phone', label: 'Phone' }]} />
        <span className="example-tools">
          <a className="pr-button quiet" href={src} target="_blank" rel="noreferrer">
            <span className="pr-button-face"><Icon name="external" size={16} /> Open alone</span>
          </a>
          <ThemeThis id={example} title={name} />
        </span>
      </div>
      <Ground id={example} className="framed">
        <div ref={stage} className="frame-room">
          <div className="screen-frame" style={{ inlineSize: width * scale, blockSize: tall * scale }}>
            <iframe ref={frame} key={src} title={`${name} preview, ${vp}`} src={src}
              style={{ inlineSize: width, blockSize: tall, transform: `scale(${scale})`, transformOrigin: '0 0' }} />
          </div>
        </div>
      </Ground>
    </ExamplePanel>
  );
}

/* Frames start one at a time, and never while the page is moving.
 *
 * A frame is same-origin, so its document hydrates on this page's own thread:
 * 50 to 200 ms each. Started as their cards scrolled into range, they cost the
 * index 22% of its frames on a 120 Hz display (30 November 2026), every one of
 * them a visible stutter. So a card asks for its frame, and the frame starts
 * once the page has been still for a moment and the frame before it has
 * loaded. */
const STILL_MS = 160;
const waiting: (() => void)[] = [];
let starting = false;
let movedAt = 0;
let timer = 0;
let listening = false;

function next() {
  if (starting || !waiting.length || timer) return;
  const still = performance.now() - movedAt;
  if (still < STILL_MS) {
    timer = window.setTimeout(() => { timer = 0; next(); }, STILL_MS - still);
    return;
  }
  starting = true;
  waiting.shift()!();
}

/** Ask for a turn. Returns how to give the turn up before it comes. */
function whenStill(start: () => void): () => void {
  if (!listening) {
    listening = true;
    addEventListener('scroll', () => { movedAt = performance.now(); }, { passive: true, capture: true });
  }
  waiting.push(start);
  next();
  return () => {
    const at = waiting.indexOf(start);
    if (at >= 0) waiting.splice(at, 1);
  };
}

/** The frame that had the turn has loaded, or is gone. */
function started() {
  starting = false;
  next();
}

/* A tile's picture: the same frame, drawn `width` wide and scaled to the tile.
   The frame centres its block, as the board does. Nothing in it can be
   reached, and nothing in it moves as it arrives. */
export function BlockThumb({ frame, width }: { frame: string; width: number }) {
  const { env } = useSiteEnv();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState([0, 0]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize([el.clientWidth, el.clientHeight]));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  /* Each thumbnail is a whole page: a document, the library and a React root.
     The index has twenty. Loaded together they were 2MB and several hundred
     requests, and scrolling past twenty live documents dropped the page to
     about 30 frames a second on a renderer without a GPU. `loading="lazy"`
     alone still loads every frame within a few thousand pixels, which on this
     page is most of them. So a frame is asked for when its card is on screen or
     about to be, and removed once the card is far away. The two distances
     differ so that scrolling a little back and forth starts nothing twice. */
  const [near, setNear] = useState(false);
  const [far, setFar] = useState(true);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setNear(true); setFar(false); return; }
    const close = new IntersectionObserver(([entry]) => setNear(entry?.isIntersecting === true), { rootMargin: '400px 0px' });
    const distant = new IntersectionObserver(([entry]) => setFar(entry?.isIntersecting !== true), { rootMargin: '2400px 0px' });
    close.observe(el);
    distant.observe(el);
    return () => { close.disconnect(); distant.disconnect(); };
  }, []);
  useEffect(() => {
    if (!near || live) return undefined;
    return whenStill(() => setLive(true));
  }, [near, live]);
  useEffect(() => { if (far) setLive(false); }, [far]);
  /* The turn is held until this frame has loaded, or has gone without loading. */
  const holding = useRef(false);
  const release = () => { if (holding.current) { holding.current = false; started(); } };
  useEffect(() => {
    if (!live) return undefined;
    holding.current = true;
    const late = window.setTimeout(release, 4000);
    return () => { clearTimeout(late); release(); };
  }, [live]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="thumb pr-plastic" ref={box} aria-hidden="true">
      {live && size[0] ? (
        <iframe tabIndex={-1} inert title="" src={frameSrc(frame, { ...env, reduceMotion: true }, true)} onLoad={release}
          style={{ inlineSize: width, blockSize: width * size[1]! / size[0], transform: `scale(${size[0] / width})` }} />
      ) : null}
    </div>
  );
}

/* The frame's content: one block, nothing else, in the environment the parent
   passed in the URL. */
export function BlockFrame({ title, ownsMain = false, children }: { title: string; ownsMain?: boolean; children: ReactNode }) {
  const [query, setQuery] = useState<string | null>(null);
  const [tile, setTile] = useState(false);
  useEffect(() => {
    const asked = new URLSearchParams(location.search);
    setQuery(asked.get('e'));
    setTile(asked.has('tile'));
  }, []);
  /* Opened alone, the frame is a page and needs a heading. Some blocks bring
     their own h1 (Auth); the rest get a visually hidden one. */
  const main = useRef<HTMLElement>(null);
  /* A tile shows the whole block, made smaller where it is taller than the tile.
     Past three fifths it would be too small to make out, so it runs off the end. */
  const [fit, setFit] = useState<CSSProperties>();
  useEffect(() => {
    const el = main.current;
    if (!tile || ownsMain || !el) return undefined;
    const measure = () => {
      const scale = Math.min(1, Math.max(0.6, (innerHeight - 48) / el.offsetHeight));
      setFit({ transform: `scale(${scale})`, marginBlockStart: Math.max(24, (innerHeight - el.offsetHeight * scale) / 2) });
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [tile, ownsMain]);
  const [ownHeading, setOwnHeading] = useState(true);
  useEffect(() => setOwnHeading(!!main.current?.querySelector('h1')), []);
  const env = useMemo<Env>(() => {
    try { return { ...DEFAULT_ENV, ...(query ? JSON.parse(query) as Partial<Env> : {}) }; } catch { return DEFAULT_ENV; }
  }, [query]);
  return (
    <EnvScope env={env} className={tile ? 'block-frame block-tile' : 'block-frame'}>
      {/* Only the second branch is measured by useFrameHeight. A block that
          owns the main landmark is a whole view and fills its viewport, so a
          frame sized to it would grow with it. */}
      {ownsMain ? (
        <div ref={main as never} className="block-frame-inner">
          {ownHeading ? null : <h1 className="visually-hidden">{title}</h1>}
          {children}
        </div>
      ) : (
        <main ref={main} className="block-frame-inner" style={fit} data-frame-content>
          {ownHeading ? null : <h1 className="visually-hidden">{title}</h1>}
          {children}
        </main>
      )}
    </EnvScope>
  );
}
