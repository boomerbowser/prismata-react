'use client';

/* Every example on the site renders in one of these.
 *
 * Layout, top to bottom: a slim toolbar (title, the environment button, code
 * toggle), the stage (an isolated Prismata scope), an optional configurator
 * column beside the stage for the component's own props, and the code. Code
 * starts collapsed to its first lines, as MUI's does.
 *
 * The stage is its own PrismataProvider, so a demo can be dark on a light page
 * or right-to-left in a left-to-right one with no iframe. */
import { useRef, useState, type ReactNode } from 'react';
import { IconButton } from '@prismata/react';
import { EnvScope } from './env';
import { useDemoEnv, useEnvPanel } from './EnvPanel';
import { Icon } from './Icon';
import { Code, forReader } from './Code';

export function DemoFrame({
  id, title, children, source, configurator, code, minHeight = 120, align = 'center', filename, codeLines = 4, flush = false,
}: {
  id: string;
  title: string;
  children: ReactNode;
  /** The demo file, as text. */
  source?: string;
  /** Generated code for a playground, which replaces `source`. */
  code?: string;
  configurator?: ReactNode;
  minHeight?: number;
  align?: 'center' | 'start' | 'stretch';
  filename?: string;
  codeLines?: number;
  flush?: boolean;
}) {
  const { env, detached } = useDemoEnv(id);
  const { openFor, open, target } = useEnvPanel();
  const [showCode, setShowCode] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const editing = open && target.kind === 'demo' && target.id === id;
  const text = code ?? (source ? forReader(source) : '');

  return (
    <figure className="demo" data-editing={editing || undefined} aria-labelledby={`${id}-title`}>
      <figcaption className="demo-bar">
        <span id={`${id}-title`} className="demo-title">{title}</span>
        {detached ? <span className="detached-tag">Own environment</span> : null}
        <span className="demo-tools">
          <IconButton
            variant="quiet"
            label={`Environment for ${title}`}
            icon={<Icon name="sliders-vertical" size={17} />}
            isSelected={editing}
            aria-controls="env-sidebar"
            aria-expanded={editing}
            onPress={() => openFor({ kind: 'demo', id, label: title })}
          />
          {text ? (
            <IconButton variant="quiet" label="Show code" icon={<Icon name="code" size={17} />} isSelected={showCode} onPress={() => setShowCode(!showCode)} />
          ) : null}
        </span>
      </figcaption>
      <div className={configurator ? 'demo-body has-config' : 'demo-body'}>
        <EnvScope env={env} className={`demo-stage align-${align}${flush ? ' flush' : ''}`} style={{ minBlockSize: minHeight }}>
          <div ref={stage} className="demo-content">{children}</div>
        </EnvScope>
        {configurator ? <div className="demo-config" aria-label={`${title} props`} role="group">{configurator}</div> : null}
      </div>
      {text && showCode ? <Code source={text} filename={filename} collapsedLines={codeLines} label={`${title} source`} /> : null}
    </figure>
  );
}
