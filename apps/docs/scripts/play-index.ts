/* The live controls on component pages, generated from what each component
 * takes, so they cannot go out of date (docs/2026-12-26-docs-site-plan.md, Q-1).
 *
 *   lib/play.generated.json     per page: the example, its controls, and where
 *                               its opening tag sits in the code shown
 *   app/_play/<id>.tsx          the example, with that one component wrapped so
 *                               the controls can set its props
 *   app/_play/index.tsx         each of those, in its own chunk
 *
 * A control is a prop with a short list of values, or an on/off prop. The types
 * come from the built package, through TypeScript, so inherited props count and
 * a value marked deprecated does not. A page has controls when its component has
 * two or more. The example is `app/_demos/<id>/Play.tsx` where there is one, and
 * otherwise the page's first example, if it shows the component once. A page
 * that needs a Play.tsx and has none fails the build, by name.
 *
 *   node scripts/play-index.ts */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { snippet } from '../lib/demo-source.ts';
import { rewrite, type Control, type Play } from '../lib/play.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = join(ROOT, 'app/_docs/pages');
const DEMOS = join(ROOT, 'app/_demos');
const OUT = join(ROOT, 'app/_play');

/* Props a reader could switch and see nothing, or that act on the page around
   the example: landmarks, announcements, focus, and what only a caller knows.
   Two channels of one colour must differ, so they are no choice on their own. */
const NOT_A_CHOICE = new Set([
  'state', 'className', 'as', 'titleAs', 'role', 'landmark', 'isBanner', 'urgent', 'autoFocus', 'restoreFocus', 'isActive',
  'isOpen', 'isPresent', 'isRemoved', 'dismissed', 'arriving', 'fidelity', 'excludeFromTabOrder', 'switchable', 'anchored',
  'iconOnly', 'openState', 'showZero', 'removal', 'isFiltered', 'isMuted', 'xChannel', 'yChannel', 'nativeCaptions', 'allowFullScreen', 'allowPictureInPicture', 'allowsMultiple', 'isDropTarget', 'isKeyboardDismissDisabled', 'shouldFocusWrap',
]);
/* The same, on one component only. */
const NOT_HERE: Record<string, string[]> = { SplitView: ['isDisabled'], FormField: ['isInvalid'], IconButton: ['circle'] };
/* Of React Aria's own props, the four every reader asks about. */
const INHERITED = new Set(['isDisabled', 'isReadOnly', 'isRequired', 'isInvalid']);
/* More than this is a form to fill in, not a few things to try. */
const MOST = 6;

/* ------------------------------------------------------------- the types */
const entry = resolve(ROOT, '../../dist/index.d.ts');
if (!existsSync(entry)) { console.error('Build the library first: dist/index.d.ts is missing'); process.exit(1); }
const program = ts.createProgram([entry], {
  moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022,
  jsx: ts.JsxEmit.ReactJSX, skipLibCheck: true, strict: true, types: [],
});
const checker = program.getTypeChecker();
const at = program.getSourceFile(entry)!;
const exported = new Map(checker.getExportsOfModule(checker.getSymbolAtLocation(at)!).map((s) => [s.name, s]));

type PropValue = { kind: 'choice'; options: string[] } | { kind: 'switch' };
/* Deprecated values are named in the props data, which reads the source; a
   declaration file keeps no comment on one member of a union. */
interface Member { name: string; type: string; default: string | null; deprecated?: string[] }
const data = JSON.parse(readFileSync(join(ROOT, 'lib/props.generated.json'), 'utf8')) as Record<string, { members?: Member[] }[]>;

function choicesOf(component: string): Map<string, PropValue> {
  const found = new Map<string, PropValue>();
  const symbol = exported.get(component);
  if (!symbol) return found;
  const real = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
  const param = checker.getTypeOfSymbolAtLocation(real, at).getCallSignatures()[0]?.parameters[0];
  if (!param) return found;
  const own = new Map((data[component]?.[0]?.members ?? []).map((m) => [m.name, m]));
  const props = new Map(checker.getTypeOfSymbolAtLocation(param, at).getProperties().map((p) => [p.name, p]));
  /* The component's own props in the order its author wrote them, then React Aria's. */
  for (const name of [...own.keys(), ...INHERITED]) {
    const prop = props.get(name);
    if (!prop || found.has(name) || NOT_A_CHOICE.has(name) || name.startsWith('default') || NOT_HERE[component]?.includes(name)) continue;
    /* Framed unless something around it already is: only the component knows. */
    if (name === 'framed' && !own.get(name)?.default) continue;
    const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(prop, at));
    const parts = type.isUnion() ? type.types : [type];
    if (parts.every((t) => t.flags & ts.TypeFlags.BooleanLike)) found.set(name, { kind: 'switch' });
    else if (parts.length > 1 && parts.every((t) => t.isStringLiteral())) {
      const old = new Set(own.get(name)?.deprecated ?? []);
      /* TypeScript sorts a union its own way; the source's order says which is ordinary. */
      const written = own.get(name)?.type ?? '';
      const options = parts.map((t) => (t as ts.StringLiteralType).value).filter((v) => !old.has(v))
        .sort((a, b) => written.indexOf(`'${a}'`) - written.indexOf(`'${b}'`));
      if (options.includes('lazy')) continue; // when an image is fetched, which nobody can see
      if (options.length > 1) found.set(name, { kind: 'choice', options });
    }
  }
  return found;
}

/* ----------------------------------------------------------- the example */
type Tag = ts.JsxOpeningElement | ts.JsxSelfClosingElement;
function tagsOf(source: string, component: string): Tag[] {
  const tags: Tag[] = [];
  const visit = (n: ts.Node) => {
    if ((ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) && n.tagName.getText() === component) tags.push(n);
    ts.forEachChild(n, visit);
  };
  visit(ts.createSourceFile('demo.tsx', source, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX));
  return tags;
}

function playOf(component: string, file: string, source: string, tag: Tag): Play {
  const written = new Map<string, ts.JsxAttribute>();
  for (const a of tag.attributes.properties) if (ts.isJsxAttribute(a)) written.set(a.name.getText(), a);
  const defaults = new Map((data[component]?.[0]?.members ?? []).map((m) => [m.name, m.default]));
  const choices: Control[] = [];
  const switches: Control[] = [];
  for (const [name, prop] of choicesOf(component)) {
    const init = written.get(name)?.initializer;
    /* Held in the example's own state: a control would fight it. */
    const held = !!init && ts.isJsxExpression(init) && !/^(true|false)$/.test(init.expression?.getText() ?? '');
    if (held) continue;
    const fallback = defaults.get(name)?.replace(/^'|'$/g, '') ?? null;
    if (prop.kind === 'choice') {
      const value = init && ts.isStringLiteral(init) ? init.text : fallback ?? '';
      choices.push({ kind: 'choice', name, options: prop.options, value: prop.options.includes(value) ? value : '', fallback });
    } else {
      const value = written.has(name) ? !init || init.getText() === '{true}' : fallback === 'true';
      switches.push({ kind: 'switch', name, value, fallback: fallback === 'true' });
    }
  }
  const controls = [...choices, ...switches].slice(0, MOST);
  let children: Play['children'] = null;
  if (ts.isJsxOpeningElement(tag)) {
    const kids = tag.parent.children;
    const only = kids.length === 1 ? kids[0] : undefined;
    if (only && ts.isJsxText(only) && only.text.trim() && !only.text.includes('\n') && only.text.length < 40) {
      children = { from: only.getStart(), to: only.getEnd() };
      controls.splice(Math.min(choices.length, controls.length), 0, { kind: 'text', name: 'children', value: only.text });
    }
  }
  return {
    component, file, source, controls, children,
    attrs: { from: tag.tagName.getEnd(), to: tag.attributes.getEnd(), list: tag.attributes.properties.map((a) => ({ name: ts.isJsxAttribute(a) ? a.name.getText() : '', text: a.getText() })) },
  };
}

/* ------------------------------------------------------------- each page */
const plays: Record<string, Play> = {};
const failures: string[] = [];
for (const f of readdirSync(PAGES).filter((n) => n.endsWith('.tsx')).sort()) {
  const id = f.slice(0, -4);
  const page = readFileSync(join(PAGES, f), 'utf8');
  const component = /imports: \['(\w+)'/.exec(page)?.[1];
  const first = /examples: \[\s*\{[\s\S]*?file: '([^']+)'/.exec(page)?.[1];
  if (!component || !first || choicesOf(component).size < 2) continue;
  const framed = /frame: true/.test(/examples: \[\s*\{[\s\S]*?\n {2,4}(?:\{|\])/.exec(page)?.[0] ?? '');
  const own = `${id}/Play.tsx`;
  const file = existsSync(join(DEMOS, own)) ? own : first;
  if (framed && file !== own) continue;
  const source = snippet(readFileSync(join(DEMOS, file), 'utf8'));
  const tags = tagsOf(source, component);
  if (tags.length !== 1) { failures.push(`${id}: ${file} shows ${component} ${tags.length} times. Add app/_demos/${own}, with one.`); continue; }
  const play = playOf(component, file, source, tags[0]!);
  /* What each control would show is still code, and says what the control says. */
  for (const c of play.controls) {
    for (const v of c.kind === 'switch' ? [!c.value] : c.kind === 'text' ? ['A <b> {c}'] : c.options.filter((o) => o !== c.value)) {
      const code = rewrite(play, { [c.name]: v });
      const broken = ts.transpileModule(code, { reportDiagnostics: true, fileName: 'demo.tsx', compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2022 } }).diagnostics?.length;
      if (broken || code === source || tagsOf(code, component).length !== 1) failures.push(`${id}: ${c.name}=${String(v)} would show:\n${code}`);
    }
  }
  if (play.controls.filter((c) => c.kind !== 'text').length >= 2) plays[id] = play;
}
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }

/* The folder holds only what this script wrote. A file for a page that no
   longer has controls is moved out of it. */
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f !== 'index.tsx' && !plays[f.replace(/\.tsx$/, '')]) renameSync(join(OUT, f), join(tmpdir(), `play-${process.pid}-${f}`));
for (const [id, play] of Object.entries(plays)) {
  const text = readFileSync(join(DEMOS, play.file), 'utf8');
  const wrapped = text.replace(/import \{([^}]*)\} from '@prismata\/react';/, (_all, names: string) => {
    const list = names.split(',').map((n) => n.trim()).filter(Boolean);
    return `import { ${list.map((n) => (n === play.component ? `${n} as Library${n}` : n)).join(', ')} } from '@prismata/react';\n` +
      `import { playable } from '../_docs/playable';\n\nconst ${play.component} = playable(Library${play.component});`;
  });
  if (wrapped === text) { console.error(`${play.file}: its import from @prismata/react was not found`); process.exit(1); }
  writeFileSync(join(OUT, `${id}.tsx`), wrapped);
}
writeFileSync(join(OUT, 'index.tsx'), "'use client';\n\n/* Generated by scripts/play-index.ts. Do not edit. */\nimport dynamic from 'next/dynamic';\nimport type { ComponentType } from 'react';\n\n" +
  'export const PLAYS: Record<string, ComponentType> = {\n' + Object.keys(plays).map((id) => `  '${id}': dynamic(() => import('./${id}')),`).join('\n') + '\n};\n');
writeFileSync(join(ROOT, 'lib/play.generated.json'), JSON.stringify(plays) + '\n');
console.log(`${Object.keys(plays).length} pages with live controls, ${Object.values(plays).reduce((n, p) => n + p.controls.length, 0)} controls`);
