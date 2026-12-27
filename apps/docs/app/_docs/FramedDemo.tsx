'use client';

/* A demo that is a whole screen: it brings its own landmarks (a banner, a
 * main) or fills a viewport, so it cannot sit inside this page's main. It is
 * shown in an iframe of /frame/demos/<dir>/<name>/, at desktop, tablet or
 * phone width, in the demo's environment, with its source beneath. */
import { useEffect, useRef, useState } from 'react';
import { SegmentedControl } from '@prismata/react';
import type { Env } from '../_site/env';
import { useDemoEnv } from '../_site/EnvPanel';
import { ExamplePanel, Ground, ThemeThis } from '../_site/DemoFrame';
import { Icon } from '../_site/Icon';
import { CodePlate } from '../_site/Code';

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
  const { env } = useDemoEnv(id);
  const src = demoFrameSrc(file, env);
  const stage = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setRoom(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const width = VIEWPORTS[vp];
  const scale = room > 0 && width > room ? room / width : 1;
  return (
    <ExamplePanel id={id} title={title}>
      <div className="example-bar">
        <SegmentedControl label="Preview width" labelHidden value={vp} onChange={(v) => { chosen.current = true; setVp(v as keyof typeof VIEWPORTS); }}
          options={[{ value: 'desktop', label: 'Desktop' }, { value: 'tablet', label: 'Tablet' }, { value: 'phone', label: 'Phone' }]} />
        <a className="pr-button quiet" href={src} target="_blank" rel="noreferrer">
          <span className="pr-button-face"><Icon name="external" size={16} /> Open alone</span>
        </a>
      </div>
      <Ground id={id} className="framed">
        <div ref={stage} className="frame-room">
          <div className="screen-frame" style={{ inlineSize: width * scale, blockSize: height }}>
            <iframe key={src} title={`${title} preview, ${vp}`} src={src} loading="lazy"
              style={{ inlineSize: width, blockSize: height / scale, transform: `scale(${scale})`, transformOrigin: '0 0' }} />
          </div>
        </div>
      </Ground>
      <CodePlate source={source} filename={file.split('/')[1]} collapsedLines={8} subject={`the ${title} code`} tools={<ThemeThis id={id} title={title} />} />
    </ExamplePanel>
  );
}
