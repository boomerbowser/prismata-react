/* A page's live example, as scripts/play-index.ts writes it to
 * lib/play.generated.json, and the code it shows once a control has changed. */
export type Control =
  | { kind: 'choice'; name: string; options: string[]; value: string; fallback: string | null }
  | { kind: 'switch'; name: string; value: boolean; fallback: boolean }
  | { kind: 'text'; name: 'children'; value: string };
export interface Play {
  component: string; file: string; source: string; controls: Control[];
  /** Where the opening tag's attributes sit in `source`, and each as written. */
  attrs: { from: number; to: number; list: { name: string; text: string }[] };
  /** Where the children sit, when they are plain words. */
  children: { from: number; to: number } | null;
}

export type Changed = Readonly<Record<string, string | boolean>>;

/* A prop as code, or nothing when it says what leaving it out would. */
function written(c: Control, v: string | boolean): string | null {
  if (c.kind === 'switch') return v === c.fallback ? null : v ? c.name : `${c.name}={false}`;
  return v === '' || v === (c.kind === 'choice' ? c.fallback : null) ? null : `${c.name}="${v}"`;
}

/* The code with what the reader has changed. An attribute they have not touched
   stays exactly as the example wrote it. */
export function rewrite(play: Play, changed: Changed): string {
  const names = Object.keys(changed);
  if (!names.length) return play.source;
  const { source, attrs, children } = play;
  const kept = attrs.list.filter((a) => a.name === 'children' || !names.includes(a.name)).map((a) => a.text);
  const added = play.controls.filter((c) => c.kind !== 'text' && names.includes(c.name)).map((c) => written(c, changed[c.name]!)).filter((t): t is string => !!t);
  /* Kept in the example's own shape: one to a line if it was written that way. */
  const gap = /\n\s*/.exec(source.slice(attrs.from, attrs.to))?.[0] ?? ' ';
  const tag = [...added, ...kept].map((t) => gap + t).join('');
  const words = children && typeof changed['children'] === 'string' ? changed['children'].replace(/[{}<>]/g, (m) => `{'${m}'}`) : null;
  return source.slice(0, attrs.from) + tag
    + (children && words !== null ? source.slice(attrs.to, children.from) + words + source.slice(children.to) : source.slice(attrs.to));
}
