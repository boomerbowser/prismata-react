/* Prismata 4.0 names the overlay's entrance and exit `overlay` and
 * `overlay-out` (R-61: Mirage is only the family's name). Core keeps `mirage`
 * and `mirage-out` as aliases of them, so a product that still asks for the
 * old names gets the same movement and, outside production, one warning per
 * name with the name to use. */
import { warnDeprecated } from '../utils/deprecated.js';

const RENAMED: Readonly<Record<string, string>> = { mirage: 'overlay', 'mirage-out': 'overlay-out' };

export function warnDeprecatedPreset(name: string | null | undefined): void {
  if (!name || !(name in RENAMED)) return;
  warnDeprecated(`preset:${name}`, `the preset "${name}" is deprecated since Prismata 4.0; use "${RENAMED[name]}".`);
}
