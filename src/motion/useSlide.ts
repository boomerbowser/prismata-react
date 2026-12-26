'use client';

/* An element sliding from where it was to where it is now, with Prismata's `reorder`
 * (d154x6). The recipe is the settle: a small turn, and the material that comes with it.
 * The distance is measured, so it is added here, on the same clock. */
import { useCallback, useEffect, useRef } from 'react';
import { animate } from 'motion/react';
import { usePrismataTheme } from '../theme/PrismataProvider.js';
import { playMaterialTracks } from './materialTracks.js';
import { getRecipe, releaseRestingStyles } from './useMotion.js';

/** Under this many px nothing was moved, only rounded. */
const STILL = 1;

export function useSlide(): (element: HTMLElement, dx: number, dy: number) => void {
  const { resolveDuration, reduceMotion } = usePrismataTheme();
  const running = useRef(new Map<HTMLElement, () => void>());

  useEffect(() => {
    const all = running.current;
    return () => { for (const stop of all.values()) stop(); all.clear(); };
  }, []);

  return useCallback((element, dx, dy) => {
    if (Math.abs(dx) < STILL && Math.abs(dy) < STILL) return;
    const recipe = getRecipe('reorder');
    if (!recipe) throw new RangeError('Prismata core has no `reorder` recipe.');
    running.current.get(element)?.();
    element.dataset['prMotionName'] = 'reorder';
    const duration = resolveDuration(recipe.duration);
    if (reduceMotion || duration === 0) { element.dataset['prMotionState'] = 'instant'; return; }
    element.dataset['prMotionState'] = 'running';

    const spring = recipe.spring?.platform?.web;
    const turns = recipe.keyframes.map((frame) => String((frame as Record<string, unknown>)['transform'] ?? 'none'));
    /* The slide takes the recipe's own spring. It goes in `translate` and the turn in
       `transform`, so neither writes over the other. */
    const slide = animate(element, { translate: [`${dx}px ${dy}px`, '0px 0px'] } as never, spring
      ? { type: 'spring', stiffness: spring.stiffness, damping: spring.damping, mass: spring.mass }
      : { duration: duration / 1000 });
    const turn = animate(element, { transform: turns } as never, { duration: duration / 1000, ease: [0.22, 0.65, 0.22, 1] });
    const material = playMaterialTracks(element, recipe, { duration, delay: 0 });
    const stop = (): void => { slide.stop(); turn.stop(); material?.(); running.current.delete(element); };
    running.current.set(element, stop);
    void Promise.all([slide, turn]).then(() => {
      if (running.current.get(element) !== stop) return;
      running.current.delete(element);
      element.style.removeProperty('translate');
      releaseRestingStyles(element, { transform: turns });
      element.dataset['prMotionState'] = 'finished';
    }, () => { /* cancelled */ });
  }, [resolveDuration, reduceMotion]);
}
