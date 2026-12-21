/* How a component tells core which state family to draw (P-40 A, R4-2).
 *
 * Core draws a state from the DOM first: `:hover`, `:disabled`,
 * `:focus-visible`, `[aria-pressed]`, `[aria-selected]`, `[aria-checked]`,
 * `[aria-busy]` and `[aria-current]` all reach its selectors. Where no native or
 * ARIA state says what the component is doing (an item picked up to move, a
 * stepper's completed step brought up to the reader, a drop target under a
 * dragged item), or where a page draws a state on purpose (a specimen, a docs
 * page, a conformance scene), the component sets `data-prismata-state`.
 *
 * The attribute's values are core's stylesheet's, which are not quite
 * `stateFamilyFor()`'s. The function answers with one of the ten families, and
 * a selected chip, tab or checkbox comes back `dipped`. Core draws the selected
 * tint on `[data-prismata-state=selected]`, so a selection state writes
 * `selected` here, and every other state writes its family. `signal`, `focus`
 * and `content` are left to the DOM: signal is the component's own ink pair,
 * focus is `:focus-visible` only (c14qz), and content changes nothing the
 * material draws.
 */
import state from '@prismata/core/core/state';

/** The values core's stylesheet draws as `data-prismata-state` (P-40 A). */
export type PrismataStateFamily = 'rest' | 'convex' | 'dipped' | 'selected' | 'held' | 'quiet' | 'raised' | 'lift';

/** States core draws with the selected tint, the counterparts of `aria-selected`,
 *  `aria-checked`, `aria-pressed` and `aria-current`. */
const SELECTION_STATES: ReadonlySet<string> = new Set([
  'selected', 'selected-row', 'start-selected', 'checked', 'checked-item', 'on', 'toggled', 'current',
]);

const DRAWN: ReadonlySet<string> = new Set(['rest', 'convex', 'dipped', 'held', 'quiet', 'raised', 'lift']);

/**
 * The `data-prismata-state` value for a catalogue component's named state, or
 * `undefined` when the material draws nothing for it (signal, focus, content).
 *
 * @param componentId the catalogue id, as in `@prismata/core/components`
 * @param stateName the state's name in the component model, such as `checked`
 */
export function prismataStateFor(componentId: string, stateName: string): PrismataStateFamily | undefined {
  if (SELECTION_STATES.has(stateName)) return 'selected';
  const family = state.stateFamilyFor(componentId, stateName);
  return DRAWN.has(family) ? (family as PrismataStateFamily) : undefined;
}

/** Spread onto the element core paints: `{ 'data-prismata-state': state }`, or
 *  nothing when no state is asked for, so no empty attribute is written. */
export function prismataStateProps(
  value: PrismataStateFamily | undefined,
): { 'data-prismata-state'?: PrismataStateFamily } {
  return value ? { 'data-prismata-state': value } : {};
}
