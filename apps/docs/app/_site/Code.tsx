'use client';

/* Source, as an example's page shows it. The page reads it from the file that
 * runs, so it cannot drift. */
import { useId, useState, type ReactNode } from 'react';
import { Button, CopyButton } from '@prismata/react';
import { highlight } from './highlight';

interface CodeProps {
  source: string; language?: string; label?: string; collapsedLines?: number; filename?: string | undefined;
  /** What Copy copies, for a screen reader that meets several on a page. */
  subject?: string;
  /** More controls in the head, before Copy. */
  tools?: ReactNode;
}

/* Code on raised Haze, its buttons in the plate's own head. It always sits on
   Frost: an example's panel, or `Code`'s. */
export function CodePlate({ source, language = 'tsx', label, collapsedLines = 0, filename, subject, tools }: CodeProps) {
  const lines = source.split('\n').length;
  const canCollapse = collapsedLines > 0 && lines > collapsedLines + 2;
  const [open, setOpen] = useState(false);
  const expanded = open || !canCollapse;
  const id = useId();
  /* Collapsed, the window opens on the JSX a reader came for, not the import
     line (MUI's collapsed demos do the same). Expanded shows the whole file. */
  const lead = canCollapse ? Math.max(0, source.split('\n').findIndex((l) => /^\s*(return \(|<[A-Z])/.test(l))) : 0;
  const shown = expanded ? source : source.split('\n').slice(lead, lead + collapsedLines + 1).join('\n');
  return (
    <div className="code-plate pr-haze raised" role="region" aria-label={label ?? (filename ? `${filename}, ${language}` : `${language} code`)}>
      <div className="code-head">
        <span className="code-file">{filename ?? language.toUpperCase()}</span>
        <span className="code-actions">
          {tools}
          <CopyButton value={source} iconSize={12} {...(subject ? { subject } : {})} />
        </span>
      </div>
      <pre id={id} className="code-pre" data-collapsed={!expanded} style={!expanded ? { ['--rows' as string]: collapsedLines } : undefined} tabIndex={0}>
        <code>{highlight(shown)}</code>
      </pre>
      {canCollapse ? (
        <div className="code-more">
          <Button variant="quiet" aria-controls={id} aria-expanded={expanded} onPress={() => setOpen(!expanded)}>
            {expanded ? 'Show less' : `Show all ${lines} lines`}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/* Code by itself on a page: the plate in a Frost panel of its own. */
export function Code(props: CodeProps) {
  return <div className="code-panel pr-frost"><CodePlate {...props} /></div>;
}
