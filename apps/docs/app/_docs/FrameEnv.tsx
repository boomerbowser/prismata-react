'use client';

/* The environment of a framed demo, passed by its parent page as ?e=. Opened
   alone the frame is a page, so it gets a main (unless the demo renders its
   own) and a visually hidden h1 (unless the demo brings one). */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DEFAULT_ENV, EnvScope, type Env } from '../_site/env';

export function FrameEnv({ title, wrapMain, children }: { title: string; wrapMain: boolean; children: ReactNode }) {
  const [query, setQuery] = useState<string | null>(null);
  useEffect(() => setQuery(new URLSearchParams(location.search).get('e')), []);
  const box = useRef<HTMLDivElement>(null);
  const [ownHeading, setOwnHeading] = useState(true);
  useEffect(() => setOwnHeading(!!box.current?.querySelector('h1')), []);
  const env = useMemo<Env>(() => {
    try { return { ...DEFAULT_ENV, ...(query ? JSON.parse(query) as Partial<Env> : {}) }; } catch { return DEFAULT_ENV; }
  }, [query]);
  return (
    <EnvScope env={env} className="demo-screen-frame">
      {wrapMain ? (
        <main ref={box as never}>
          {ownHeading ? null : <h1 className="visually-hidden">{title}</h1>}
          {children}
        </main>
      ) : (
        <div ref={box}>
          {ownHeading ? null : <h1 className="visually-hidden">{title}</h1>}
          {children}
        </div>
      )}
    </EnvScope>
  );
}
