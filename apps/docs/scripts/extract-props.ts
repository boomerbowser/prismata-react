/* Props for the component pages' API tables, read from this repository's own
 * source (../../src), so a table cannot disagree with the component.
 *
 * A small stand-in for react-docgen-typescript (plan §3.10). It reads each
 * documented component's exported `…Props` interface, its JSDoc and the React
 * Aria interface it extends, and writes lib/props.generated.json, plus every
 * name the package exports to lib/exports.generated.json for the import lines.
 * Both are gitignored and rebuilt by `dev` and `build`. Nothing in the tables
 * is typed by hand.
 *
 *   node scripts/extract-props.ts
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const REACT_LIB = resolve(here, '../../..');

/* Component name → the interfaces its page documents. */
/* A documented interface, or [source interface, name shown, the interface it extends]. */
type Documented = string | [string, string?, string?];
const DOCUMENTED: Record<string, Documented[]> = {
  Button: ['ButtonProps'],
  Tabs: ['TabsProps', 'TabItem'],
  /* RadioGroupProps is React Aria's interface joined to the library's own
     `GroupExtras`, so the extras are what the table lists. */
  RadioGroup: [['GroupExtras', 'RadioGroupProps', 'AriaRadioGroupProps'], 'RadioProps'],
  Switch: ['SwitchProps'],
  AuthBlock: ['AuthBlockProps'],
  PricingBlock: ['PricingBlockProps'],
  SettingsBlock: ['SettingsBlockProps'],
};

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(name) && !/\.(test|stories|jest\.test)\./.test(name)) out.push(p);
  }
  return out;
}

const files = walk(resolve(REACT_LIB, 'src'));
const sources = files.map((f): [string, string] => [f, readFileSync(f, 'utf8')]);

function findInterface(name: string, hint: string | undefined): { file: string; head: string; body: string } | null {
  /* The exporting file first: two modules can declare an interface of the same
     name (a chart's MarkProps and Highlight's), and the table must be the one
     beside the component. */
  const ordered = hint ? [...sources.filter(([f]) => f === hint), ...sources.filter(([f]) => f !== hint)] : sources;
  for (const [file, text] of ordered) {
    const at = text.search(new RegExp(`(export )?interface ${name}\\b`));
    if (at < 0) continue;
    const open = text.indexOf('{', at);
    let depth = 0, end = open;
    for (; end < text.length; end++) {
      if (text[end] === '{') depth++;
      else if (text[end] === '}' && --depth === 0) break;
    }
    return { file: file.slice(REACT_LIB.length + 1), head: text.slice(at, open), body: text.slice(open + 1, end) };
  }
  return null;
}

const clean = (doc: string): string => doc
  .replace(/^\/\*\*?|\*\/$/g, '')
  .split('\n').map((l: string) => l.replace(/^\s*\*\s?/, '')).join(' ')
  .replace(/\s+/g, ' ')
  /* The rulings a comment cites are this repository's own. */
  .replace(/\s*\((?:[A-Z]{1,2}\d?-\d+)(?: [A-Z])?\)/g, '').trim();

interface Member { name: string; type: string; required: boolean; doc: string; default: string | null; deprecated?: string[] }
function parseMembers(body: string): Member[] {
  const members: Member[] = [];
  /* One member: optional JSDoc, a name, optional `?`, a type up to the `;` at depth 0. */
  let i = 0, doc = '';
  while (i < body.length) {
    const rest = body.slice(i);
    const ws = rest.match(/^\s+/);
    if (ws) { i += ws[0].length; continue; }
    if (rest.startsWith('/*')) {
      const end = rest.indexOf('*/') + 2;
      const block = rest.slice(0, end);
      if (block.startsWith('/**')) doc = clean(block);
      i += end; continue;
    }
    if (rest.startsWith('//')) { i += rest.indexOf('\n') + 1 || rest.length; continue; }
    const m = rest.match(/^(readonly\s+)?(['\w-]+)(\?)?\s*:/);
    if (!m) { i++; continue; }
    let j = m[0].length, depth = 0;
    for (; j < rest.length; j++) {
      const c = rest[j] ?? '';
      if ('{(<['.includes(c)) depth++;
      else if ('})>]'.includes(c) && !(c === '>' && rest[j - 1] === '=')) depth--;
      else if (c === ';' && depth === 0) break;
      else if (c === '\n' && depth === 0 && !/(?:[|&]|\*\/)\s*$/.test(rest.slice(m[0].length, j)) && !/^\s*(?:\/\*\*(?:(?!\*\/)[\s\S])*\*\/\s*)?[|&]/.test(rest.slice(j + 1))) break;
    }
    const type = rest.slice(m[0].length, j).replace(/\s+/g, ' ').trim();
    const defaultMatch = doc.match(/[Dd]efaults? (?:to )?`([^`]+)`/);
    members.push({ name: (m[2] ?? '').replace(/'/g, ''), type, required: !m[3], doc, default: defaultMatch?.[1] ?? null });
    doc = '';
    i += j + 1;
  }
  return members;
}

/* A member typed by a local alias (`variant?: ButtonVariant`) takes its values
   and, when it has no JSDoc of its own, the alias's first paragraph. */
function findAlias(name: string): { doc: string; value: string } | null {
  for (const [, text] of sources) {
    const m = text.match(new RegExp(`(/\\*\\*(?:(?!\\*/)[\\s\\S])*\\*/\\s*)?export type ${name}\\s*=\\s*([^;]+);`));
    if (m) return { doc: m[1] ? clean(m[1].trim()) : '', value: (m[2] ?? '').replace(/\s+/g, ' ').trim() };
  }
  return null;
}

/* Defaults are read from the component's destructuring, where they live. */
function defaultsOf(component: string): Record<string, string> {
  const found: Record<string, string> = {};
  for (const [, text] of sources) {
    const at = text.search(new RegExp(`(function ${component}\\s*\\(\\s*\\{)`));
    if (at < 0) continue;
    const open = text.indexOf('{', at);
    let depth = 0, end = open;
    for (; end < text.length; end++) {
      if (text[end] === '{') depth++;
      else if (text[end] === '}' && --depth === 0) break;
    }
    for (const m of text.slice(open + 1, end).matchAll(/(\w+)\s*=\s*('[^']*'|"[^"]*"|-?[\d.]+|true|false)/g)) if (m[1] && m[2]) found[m[1]] = m[2];
    break;
  }
  return found;
}

const HINTS: Record<string, string> = {};
/* Every other exported component documents its own `…Props` interface, so a
   page can name any component and get its table. The hand-listed entries
   above win where they say more. */
for (const [file, text] of sources) {
  if (!/src\/(components|charts|form|overlays|feedback|commerce|theme|motion|media|editor)\//.test(file)) continue;
  for (const m of text.matchAll(/export (?:const|function) ([A-Z]\w+)/g)) {
    const name = m[1];
    if (!name) continue;
    if (DOCUMENTED[name] || !new RegExp(`interface ${name}Props\\b`).test(text)) continue;
    DOCUMENTED[name] = [`${name}Props`];
    HINTS[name] = file;
  }
}

const out: Record<string, unknown[]> = {};
for (const [component, names] of Object.entries(DOCUMENTED)) {
  out[component] = names.map((entry) => {
    const [source, name = source, inherits = null] = Array.isArray(entry) ? entry : [entry];
    const found = findInterface(source, HINTS[component]);
    if (!found) return { name, missing: true };
    const ext = found.head.match(/extends\s+(?:Omit<\s*)?([A-Za-z]+)/);
    const owner = name.replace(/Props$/, '');
    const defaults = defaultsOf(owner);
    const members = parseMembers(found.body).map((m) => {
      const alias = /^[A-Z]\w+$/.test(m.type) ? findAlias(m.type) : null;
      /* A value marked deprecated still works and is not offered: the table and
         the live controls leave it out. */
      const written = alias && /['|]/.test(alias.value) ? alias.value : m.type;
      const deprecated = [...written.matchAll(/\/\*\*(?:(?!\*\/).)*@deprecated(?:(?!\*\/).)*\*\/\s*\|?\s*'([^']+)'/g)].map((d) => d[1] ?? '');
      return {
        ...m,
        type: written.replace(/\s*\/\*\*(?:(?!\*\/).)*@deprecated(?:(?!\*\/).)*\*\/\s*\|?\s*'[^']+'/g, '').replace(/^\|\s*/, ''),
        ...(deprecated.length ? { deprecated } : {}),
        doc: m.doc || (alias ? alias.doc.split(/(?<=\.) /).slice(0, 2).join(' ') : ''),
        default: m.default ?? defaults[m.name] ?? null,
      };
    });
    return { name, file: found.file, extends: inherits ?? (ext ? ext[1] : null), members };
  });
}

writeFileSync(resolve(here, '../lib/props.generated.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`props for ${Object.keys(out).length} components`);

/* Every PascalCase name the library exports from its main and blocks entries,
   so generated pages show a real import line or none at all. */
const exported = new Set<string>();
for (const [file, text] of sources) {
  if (!/src\/(components|charts|form|overlays|feedback|commerce|theme|motion)\//.test(file)) continue;
  for (const m of text.matchAll(/export (?:const|function|class) ([A-Z]\w+)/g)) if (m[1]) exported.add(m[1]);
}
writeFileSync(resolve(here, '../lib/exports.generated.json'), JSON.stringify([...exported].sort(), null, 0) + '\n');
console.log('exports', exported.size);
