/* What the component pages say about the library's own exports and props, read
 * from the two files scripts/extract-props.ts writes. Server only.
 *
 * Apart from site.ts because those files exist only after a docs build, and
 * scripts/site-index.ts, which reads site.ts, is type-checked before one. */
import exportsList from './exports.generated.json';
import propsGenerated from './props.generated.json';

/* The export a catalogue name refers to, matched against what the library
   really exports (lib/exports.generated.json, from scripts/extract-props.ts).
   No match, no import line: a guessed name is worse than none. */
const norm = (s: string) => s.toLowerCase().replace(/colour/g, 'color').replace(/centre/g, 'center').replace(/[\s-]/g, '');
const exportByName = new Map((exportsList as string[]).map((e) => [norm(e), e]));
export const exportFor = (name: string): string | undefined => exportByName.get(norm(name));

export interface PropsMember { name: string; type: string; required: boolean; doc: string; default: string | null }
export interface PropsEntry { name: string; extends: string | null; file?: string; members?: PropsMember[] }
export const propsFor = (key: string): PropsEntry[] => (propsGenerated as unknown as Record<string, PropsEntry[]>)[key] ?? [];
