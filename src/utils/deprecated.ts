/* One warning per deprecated name, outside production.
 *
 * A product that still uses a name Prismata React has renamed keeps working,
 * and is told once, with the name to use, rather than on every render. */
const warned = new Set<string>();

export function warnDeprecated(key: string, message: string): void {
  if (warned.has(key)) return;
  /* Bundlers replace process.env.NODE_ENV; read it through globalThis so the
     library needs no Node types and a browser without `process` is fine. */
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  if (env?.['NODE_ENV'] === 'production') return;
  warned.add(key);
  console.warn(`@prismata/react: ${message}`);
}
