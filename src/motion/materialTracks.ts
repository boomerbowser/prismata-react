/* The material moving with the movement (NM-2, P-44 A; c66uh).
 *
 * A recipe's keyframes say where an element goes. Its `tracks` say what the
 * material does on the way: how far the face bends towards its convex or dipped
 * state, which elevation it has reached, and how much of the selected tint it
 * shows. A movement played without them slides a still edge across the page,
 * which is the one thing no Prismata animation may do.
 *
 * Core computes the frames (`presets.materialFrames`), so every platform draws
 * the same ones. This plays them beside the movement on the same clock, through
 * the Web Animations API instead of Motion: a pseudo-element can take part, and
 * when the frames end nothing is left inline, so the state's own CSS takes over.
 */
import presets from '@prismata/core/core/presets';

/* Core publishes the function and does not type it yet. */
interface MaterialFrame { offset?: number; boxShadow: string; tint?: number }
interface ShadowLayer { rgba: readonly number[] }
const core = presets as unknown as {
  materialFrames(recipe: PrismataRecipe, shadows: Readonly<Record<string, string>>): MaterialFrame[] | null;
  parseShadow(css: string): ShadowLayer[];
};

interface Surface { element: HTMLElement; layer: '::before' | undefined }

const casts = (element: Element, layer?: string): boolean => {
  const shadow = getComputedStyle(element, layer).boxShadow;
  return shadow !== '' && shadow !== 'none';
};

/* Core's materials, and the pieces it cuts from them. Stone and Plastic lie flat, and
   still have an edge to bend. */
const MATERIAL = /(?:^|\s)pr-(?:plastic|frost|resin|glass|haze|surface|stone|button|control|tag|status|nav-item|dock|group|dialog)(?=[\s-]|$)/;

/* Where an element's edge is drawn: on itself, or, for Haze, on the feathered
   layer behind its text. */
function edgeOf(element: Element): Surface | null {
  if (!(element instanceof HTMLElement)) return null;
  if (casts(element)) return { element, layer: undefined };
  const before = getComputedStyle(element, '::before').content;
  if (before !== '' && before !== 'none' && casts(element, '::before')) return { element, layer: '::before' };
  return MATERIAL.test(element.className) ? { element, layer: undefined } : null;
}

/**
 * The surface a recipe bends. Usually the element it plays on. A recipe can also
 * play on a box around the surface (a list item around its row, a step around its
 * marker): a box with one child stands for that child, and a control's recipe
 * finds the control. Text and layout have no edge to bend, and get none.
 */
export function surfaceOf(element: HTMLElement, recipe: PrismataRecipe): Surface | null {
  let at: Element = element;
  for (let depth = 0; depth < 4; depth += 1) {
    const edge = edgeOf(at);
    if (edge) return edge;
    if (at.childElementCount !== 1) break;
    at = at.firstElementChild!;
  }
  if (recipe.category === 'Controls') {
    for (const inner of element.querySelectorAll('[class*="pr-"]')) {
      const edge = edgeOf(inner);
      if (edge) return edge;
    }
  }
  return null;
}

/**
 * The recipe with its resting ends left to the surface. A depth track names an
 * elevation, and an elevation is only the outer shadow: core's Haze level has no rim,
 * so a toast that settled on it gained its highlight in one jump when the frames
 * ended. An arrival settles on the surface as it is drawn, an exit leaves from it,
 * and a movement that begins and ends flat does both. The levels between are core's.
 */
export function restingOn(recipe: PrismataRecipe): PrismataRecipe {
  const depth = recipe.tracks?.depth;
  if (!depth?.length) return recipe;
  const last = depth.length - 1;
  const leaves = depth[last] === 'flat';
  const arrives = !leaves || depth[0] === 'flat';
  /* Core reads a frame with no level as the resting shadow. */
  const held = depth.map((level, i) => ((i === last && arrives) || (i === 0 && leaves) ? 'rest' : level));
  return { ...recipe, tracks: { ...recipe.tracks, depth: held } } as PrismataRecipe;
}

const EASING = 'cubic-bezier(0.22, 0.65, 0.22, 1)';

/** Play a recipe's material beside its movement. Returns how to stop it, or null
 *  when the recipe has no tracks or there is no surface to draw them on. */
export function playMaterialTracks(
  element: HTMLElement,
  recipe: PrismataRecipe,
  { duration, delay = 0 }: { duration: number; delay?: number },
): (() => void) | null {
  if (!recipe.tracks || recipe.loop || typeof element.animate !== 'function') return null;
  /* The lite tier leaves the shading where the state puts it, as core's runtime does. */
  if (element.closest('[data-prismata-fidelity="lite"]')) return null;
  const surface = surfaceOf(element, recipe);
  if (!surface) return null;

  const css = getComputedStyle(surface.element);
  const token = (name: string): string => css.getPropertyValue(name).trim();
  /* A button rests on core's own list, which has a slot for every bend. Any other
     surface rests on the shadow it is drawn with, so the frames begin and end on it
     and nothing jumps when they hand back to the stylesheet. */
  const own = getComputedStyle(surface.element, surface.layer).boxShadow;
  const rest = surface.element.matches('.pr-button') ? token('--pr-button-default-shadow') || own : own;
  const frames = core.materialFrames(restingOn(recipe), {
    rest,
    convex: token('--pr-button-hover-shadow') || rest,
    dipped: token('--pr-button-pressed-shadow') || rest,
    content: token('--pr-shadow-content') || rest,
    panel: token('--pr-shadow-panel') || rest,
    float: token('--pr-shadow-float') || rest,
  });
  if (!frames) return null;

  const timing: KeyframeAnimationOptions = { duration, delay, easing: EASING, fill: 'backwards' };
  const at = (frame: MaterialFrame): { offset?: number } => (typeof frame.offset === 'number' ? { offset: frame.offset } : {});
  const running: Animation[] = [];
  if (recipe.tracks.bend || recipe.tracks.depth) {
    running.push(surface.element.animate(
      frames.map((frame) => ({ ...at(frame), boxShadow: frame.boxShadow })),
      { ...timing, ...(surface.layer ? { pseudoElement: surface.layer } : {}) },
    ));
  }
  /* The tint lies on the pad, a control's `::before`. A control without one is
     tinted by its state alone. */
  const pad = getComputedStyle(surface.element, '::before').content;
  const tint = core.parseShadow(`0 0 0 ${token('--pr-selected-tint') || 'rgba(0,0,0,0)'}`)[0]?.rgba; // prismata-allow-literal: no tint, where core publishes none
  if (recipe.tracks.tint && tint && pad !== '' && pad !== 'none') {
    const wash = (share = 0): string => {
      const colour = `rgba(${tint[0]}, ${tint[1]}, ${tint[2]}, ${Number(((tint[3] ?? 1) * share).toFixed(4))})`; // prismata-allow-literal: core's tint at a share of its strength
      return `linear-gradient(${colour}, ${colour})`;
    };
    running.push(surface.element.animate(
      frames.map((frame) => ({ ...at(frame), backgroundImage: wash(frame.tint) })),
      { ...timing, pseudoElement: '::before' },
    ));
  }
  return () => { for (const animation of running) animation.cancel(); };
}
