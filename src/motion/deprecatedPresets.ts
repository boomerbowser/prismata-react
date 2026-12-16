/* Prismata 4.0 names the overlay's entrance and exit `overlay` and
 * `overlay-out` (R-61: Mirage is only the family's name). Core keeps `mirage`
 * and `mirage-out` as aliases of them, so a product that still asks for the
 * old names gets the same movement and, outside production, one warning per
 * name with the name to use. */
const RENAMED: Readonly<Record<string, string>> = { mirage: 'overlay', 'mirage-out': 'overlay-out' };
const warned = new Set<string>();

export function warnDeprecatedPreset(name: string | null | undefined): void {
  if (!name || !(name in RENAMED) || warned.has(name)) return;
  /* Bundlers replace process.env.NODE_ENV; read it through globalThis so the
     library needs no Node types and a browser without `process` is fine. */
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  if (env?.['NODE_ENV'] === 'production') return;
  warned.add(name);
  console.warn(`@prismata/react: the preset "${name}" is deprecated since Prismata 4.0; use "${RENAMED[name]}".`);
}
