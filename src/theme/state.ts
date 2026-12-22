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
 * tint on `[data-prismata-state=selected]`, so a selected, checked, on or
 * toggled state writes `selected` here, unless the component's own override
 * says the state changes only content (a menu's checked item, a file input's
 * selected file). Every other state writes its family.
 *
 * Three states are left to the DOM. `content` changes nothing the material
 * draws. `signal` is the component's own ink pair, which core reads with a
 * `data-prismata-signal` beside it. `current` is not drawn by attribute at
 * all: every rule for it keys on `aria-current`.
 *
 * `focus` is written only when a page asks for it (a specimen, a docs page). A
 * component's real focus is `:focus-visible` alone (c14qz).
 */
import state from '@prismata/core/core/state';

/** The values core's stylesheet draws as `data-prismata-state` (P-40 A). */
export type PrismataStateFamily = 'rest' | 'convex' | 'dipped' | 'selected' | 'held' | 'quiet' | 'raised' | 'lift' | 'focus';

/** States core draws with the selected tint, the counterparts of `aria-selected`,
 *  `aria-checked` and `aria-pressed`. */
const SELECTION_STATES: ReadonlySet<string> = new Set([
  'selected', 'selected-row', 'start-selected', 'checked', 'checked-item', 'on', 'toggled',
]);

const DRAWN: ReadonlySet<string> = new Set(['rest', 'convex', 'dipped', 'held', 'quiet', 'raised', 'lift', 'focus']);

/**
 * The `data-prismata-state` value for a catalogue component's named state, or
 * `undefined` when the DOM draws it instead (content, signal, current).
 *
 * @param componentId the catalogue id, as in `@prismata/core/components`
 * @param stateName the state's name in the component model, such as `checked`
 */
export function prismataStateFor(componentId: string, stateName: string): PrismataStateFamily | undefined {
  if (stateName === 'current') return undefined;
  const family = state.stateFamilyFor(componentId, stateName);
  if (family === 'dipped' && SELECTION_STATES.has(stateName)) return 'selected';
  return DRAWN.has(family) ? (family as PrismataStateFamily) : undefined;
}

/** Spread onto the element core paints: `{ 'data-prismata-state': state }`, or
 *  nothing when no state is asked for, so no empty attribute is written. */
export function prismataStateProps(
  value: PrismataStateFamily | undefined,
): { 'data-prismata-state'?: PrismataStateFamily } {
  return value ? { 'data-prismata-state': value } : {};
}
