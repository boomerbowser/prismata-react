'use client';

/* A demo that is a whole screen: it brings its own landmarks (a banner, a
 * main) or fills a viewport, so it cannot sit inside this page's main. It is
 * shown in an iframe of /frame/demos/<dir>/<name>/, at desktop, tablet or
 * phone width, in the demo's environment, with its source beneath. */
import { useEffect, useRef, useState } from 'react';
import { SegmentedControl } from '@prismata/react';
import type { Env } from '../_site/env';
import { useDemoEnv, useEnvPanel } from '../_site/EnvPanel';
import { Icon } from '../_site/Icon';
import { Code } from '../_site/Code';

/* Desktop renders at 1280px, so a shell's wide layout really applies, and is
   scaled down to fit the column; tablet and phone are drawn at their size. */
const VIEWPORTS = { desktop: 1280, tablet: 768, phone: 390 } as const;
export const demoFrameSrc = (file: string, env: Env) =>
  `/frame/demos/${file.replace(/\.tsx$/, '')}/?e=${encodeURIComponent(JSON.stringify(env))}`;

export function FramedDemo({ id, title, file, source, height = 520 }: { id: string; title: string; file: string; source: string; height?: number }) {
  const [vp, setVp] = useState<keyof typeof VIEWPORTS>('desktop');
  /* On a phone the desktop preview is 1280px drawn a quarter of its size, too
     small to read. The first width shown is the one the reader is holding,
     until they choose another. The server cannot know, so it starts at
     desktop and this runs once after hydration. */
  const chosen = useRef(false);
  useEffect(() => {
    if (!chosen.current && window.matchMedia('(max-width: 640px)').matches) setVp('phone');
  }, []);
  const { env, detached } = useDemoEnv(id);
  const { openFor } = useEnvPanel();
  const src = demoFrameSrc(file, env);
  const stage = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setRoom(el.clientWidth - 32));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const width = VIEWPORTS[vp];
  const scale = room > 0 && width > room ? room / width : 1;
  return (
    <figure className="demo block-preview" aria-label={title}>
      <figcaption className="demo-bar">
        <SegmentedControl label="Preview width" labelHidden value={vp} onChange={(v) => { chosen.current = true; setVp(v as keyof typeof VIEWPORTS); }}
          options={[{ value: 'desktop', label: 'Desktop' }, { value: 'tablet', label: 'Tablet' }, { value: 'phone', label: 'Phone' }]} />
        {detached ? <span className="detached-tag">Own environment</span> : null}
        <span className="demo-tools">
          <button type="button" className="pr-bare tool-link" onClick={() => openFor({ kind: 'demo', id, label: title })}>
            <Icon name="sliders-vertical" size={16} /> Environment
          </button>
          <a className="tool-link" href={src} target="_blank" rel="noreferrer"><Icon name="external" size={16} /> Open alone</a>
        </span>
      </figcaption>
      <div className="block-stage pr-plastic" ref={stage}>
        <div className="screen-frame" style={{ inlineSize: width * scale, blockSize: height }}>
          <iframe key={src} title={`${title} preview, ${vp}`} src={src} loading="lazy"
            style={{ inlineSize: width, blockSize: height / scale, transform: `scale(${scale})`, transformOrigin: '0 0' }} />
        </div>
      </div>
      <Code source={source} filename={file.split('/')[1]} collapsedLines={8} />
    </figure>
  );
}
