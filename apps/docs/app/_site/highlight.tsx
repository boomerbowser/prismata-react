/* A small TSX tokenizer for the code on the site, coloured with core's own roles
 * only (site.css, "code"), so a reader can scan it. Prismata's CodeBlock has no
 * syntax colouring; Shiki at build time would be a new dependency. */
import type { ReactNode } from 'react';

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
