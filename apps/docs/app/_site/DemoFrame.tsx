'use client';

/* An example: one Frost panel holding the running part on its own ground, its
 * controls when it has any, and its code below (design/docs-site, the Button
 * board; code below by Meridian's word, 26 December 2026).
 *
 * The example wears the site's theme by standing in it. Only one given a theme
 * of its own gets a provider: a provider writes every one of Prismata's
 * properties onto its element, and one on each example made a page like Button
 * about 150 KB heavier. */
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { IconButton } from '@prismata/react';
import { EnvScope } from './env';
import { useDemoEnv, useEnvPanel } from './EnvPanel';
import { Icon } from './Icon';
import { CodePlate } from './Code';

/* Points the theme panel at one example. */
export function ThemeThis({ id, title }: { id: string; title: string }) {
  const { openFor, setOpen, open, target } = useEnvPanel();
  const here = open && target.kind === 'demo' && target.id === id;
  return (
    <IconButton
      variant="quiet" label={`Theme for ${title}`} icon={<Icon name="colour" size={24} />}
      aria-controls="theme-panel" aria-expanded={here}
      onPress={() => (here ? setOpen(false) : openFor({ kind: 'demo', id, label: title }))}
    />
  );
}

/* The ground an example stands on: the site's own Plastic, or its own theme's. */
export function Ground({ id, className = '', style, children }: { id: string; className?: string; style?: CSSProperties; children: ReactNode }) {
  const { env, detached } = useDemoEnv(id);
  if (detached) return <EnvScope env={env} className={`example-ground ${className}`} {...(style ? { style } : {})}>{children}</EnvScope>;
  const plain = env.ground === 'canvas';
  return <div className={`example-ground ${plain ? 'on-canvas' : 'pr-plastic'} ${className}`} style={style}>{children}</div>;
}

/* The panel. `data-example` is how the theme panel finds the one in view. */
export function ExamplePanel({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const { open, target } = useEnvPanel();
  const editing = open && target.kind === 'demo' && target.id === id;
  return (
    <figure className="example pr-frost" aria-label={title} data-example={id} data-example-title={title} data-editing={editing || undefined}>
      {children}
    </figure>
  );
}

export function DemoFrame({ id, title, children, source, controls, minHeight = 120, align = 'center', filename, codeLines = 8 }: {
  id: string;
  title: string;
  children: ReactNode;
  /** The code, as shown. */
  source: string;
  controls?: ReactNode;
  minHeight?: number | undefined;
  align?: 'center' | 'start' | 'stretch';
  filename?: string | undefined;
  codeLines?: number;
}) {
  /* Whether the example has room beside its controls, asked with them beside it.
     Set on the element rather than in state: it is the browser's answer about
     layout, and drawing the example again would not change it. */
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = top.current;
    if (!row || !controls) return undefined;
    let width = -1;
    const fit = () => {
      if (row.clientWidth === width) return;
      width = row.clientWidth;
      row.removeAttribute('data-wide');
      const ground = row.firstElementChild!;
      if (ground.scrollWidth > ground.clientWidth + 1) row.setAttribute('data-wide', '');
    };
    const watch = new ResizeObserver(fit);
    watch.observe(row);
    return () => watch.disconnect();
  }, [!controls]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ExamplePanel id={id} title={title}>
      <div ref={top} className={controls ? 'example-top has-controls' : 'example-top'}>
        <Ground id={id} className={`align-${align}`} style={{ minBlockSize: minHeight }}>{children}</Ground>
        {controls ? <div className="example-controls" role="group" aria-label={`${title}: props`}>{controls}</div> : null}
      </div>
      <CodePlate source={source} filename={filename} collapsedLines={codeLines} subject={`the ${title} code`} tools={<ThemeThis id={id} title={title} />} />
    </ExamplePanel>
  );
}
