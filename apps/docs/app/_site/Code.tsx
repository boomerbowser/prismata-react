'use client';

/* Source display for demos.
 *
 * The source shown is the demo file itself, read from disk by the page that
 * renders it, so it cannot drift. Prismata's CodeBlock has no syntax
 * colouring; this adds a small TSX tokenizer, coloured with core's text, muted and primary roles only, so a
 * reader can scan it. Shiki at build time remains an option (HANDOFF §11.3);
 * it would be a new dependency. */
import { useId, useState, type ReactNode } from 'react';
import { Button, CopyButton } from '@prismata/react';

const RULES: [RegExp, string][] = [
  [/^\/\*[\s\S]*?\*\/|^\/\/[^\n]*/, 'c'],
  [/^(['"`])(?:\\.|(?!\1)[^\\])*\1/, 's'],
  [/^<\/?[A-Z][\w.]*/, 't'],
  [/^<\/?[a-z][\w-]*/, 'h'],
  [/^\b(import|from|export|default|function|return|const|let|type|interface|as|if|else|new|async|await)\b/, 'k'],
  [/^\b(true|false|null|undefined)\b|^\b\d[\d_.]*\b/, 'n'],
  [/^[A-Za-z_$][\w$]*(?==)/, 'a'],
  [/^[A-Za-z_$][\w$]*/, ''],
  [/^\s+/, ''],
  [/^[\s\S]/, 'p'],
];

export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let rest = code, i = 0;
  while (rest) {
    for (const [re, cls] of RULES) {
      const m = re.exec(rest);
      if (m) {
        out.push(cls ? <span key={i++} className={`tk-${cls}`}>{m[0]}</span> : m[0]);
        rest = rest.slice(m[0].length);
        break;
      }
    }
  }
  return out;
}

/* Demo files carry a header comment for maintainers; readers get the code. */
export const forReader = (src: string) => src.replace(/^\/\*[\s\S]*?\*\/\s*/, '').trimEnd();

export function Code({ source, language = 'tsx', label, collapsedLines = 0, filename }: {
  source: string; language?: string; label?: string; collapsedLines?: number; filename?: string;
}) {
  const lines = source.split('\n').length;
  const canCollapse = collapsedLines > 0 && lines > collapsedLines + 2;
  const [expanded, setExpanded] = useState(!canCollapse);
  const id = useId();
  /* Collapsed, the window opens on the JSX a reader came for, not the import
     line (MUI's collapsed demos do the same). Expanded shows the whole file. */
  const lead = canCollapse ? Math.max(0, source.split('\n').findIndex((l) => /^\s*(return \(|<[A-Z])/.test(l))) : 0;
  const shown = expanded ? source : source.split('\n').slice(lead, lead + collapsedLines + 1).join('\n');
  return (
    <div className="code pr-haze flat sunken" role="region" aria-label={label ?? (filename ? `${filename}, ${language}` : `${language} code`)}>
      <div className="code-head">
        <span className="code-file">{filename ?? language}</span>
        <span className="code-actions">
          {canCollapse ? (
            <Button variant="quiet" aria-controls={id} aria-expanded={expanded} onPress={() => setExpanded(!expanded)}>
              {expanded ? 'Collapse' : `Show all ${lines} lines`}
            </Button>
          ) : null}
          <CopyButton value={source} label="Copy code" />
        </span>
      </div>
      <pre id={id} className="code-pre pr-scroll-resin" data-collapsed={!expanded} style={!expanded ? { ['--rows' as string]: collapsedLines } : undefined} tabIndex={0}>
        <code>{highlight(shown)}</code>
      </pre>
    </div>
  );
}
