'use client';

/* How near the window's edge a part that floats over the page may come (S-14): 16, or 8 at
 * compact density. Core publishes the number and places nothing, so every floating part here
 * asks for it.
 *
 * React Aria keeps `containerPadding` between a part it places and the window, turns the part
 * over when the room left on one side is less, and caps its height by what remains. A product
 * may ask for more room; less is raised to the floor (S-9).
 */
import { usePrismataTheme } from '../theme/PrismataProvider.js';
import { prismataWindowFloor } from '../theme/tokens.generated.js';

export function useWindowFloor(asked = 0): number {
  return Math.max(asked, prismataWindowFloor[usePrismataTheme().density]);
}
