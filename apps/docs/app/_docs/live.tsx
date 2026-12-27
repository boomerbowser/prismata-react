'use client';

/* The running parts the pages place by name: the home demo and
 * the motion card. Component demos are not here: each
 * page loads only its own, through app/_docs/demos.generated.ts. */
import { useEffect, useMemo, useRef, type ComponentType, type ReactNode } from 'react';
import motionRecipes from '@prismata/core/motion-recipes';
import { EnvScope, useSiteEnv } from '../_site/env';

import Workspace from '../_demos/home/Workspace';

/* The home page's demo, by its file under app/_demos/. */
const DEMOS: Record<string, ComponentType> = {
  'home/Workspace.tsx': Workspace,
};

export function Demo({ file }: { file: string }) {
  const D = DEMOS[file];
  if (!D) throw new Error(`No demo registered for app/_demos/${file}`);
  return <D />;
}

/* ---------------------------------------------------------------- motion */

interface Recipe { id: string; label: string; duration: number; engine: string; reduced: string; spring?: { dampingRatio: number } }
const recipes = (motionRecipes as unknown as { recipes: Recipe[] }).recipes;

/* One motion recipe, played by the component itself at the reader's speed and
   at a quarter of it, both following reduced motion. */
/* Fits a specimen to its stage. The specimen is laid out at its own size; if
   that is wider than the stage, it is zoomed down by the ratio. `zoom`, not a
   transform, so the stage's height follows and nothing overlaps. It is
   measured again only when the stage's width changes, because zooming changes
   the height, and reacting to that would measure in a loop. */
function FitStage({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    const stage = el?.parentElement;
    if (!el || !stage) return;
    let width = -1;
    const fit = () => {
      if (stage.clientWidth === width) return;
      width = stage.clientWidth;
      el.style.zoom = '';
      const room = stage.clientWidth - parseFloat(getComputedStyle(stage).paddingInlineStart) - parseFloat(getComputedStyle(stage).paddingInlineEnd);
      /* The widest child, not the wrapper: a centred child overflows to both
         sides, and the wrapper's scroll width counts only the far one. */
      const need = Math.max(el.scrollWidth, ...Array.from(el.children, (child) => Math.max(child.scrollWidth, child.getBoundingClientRect().width)));
      if (need > room + 1 && room > 0) el.style.zoom = String(Math.floor((room / need) * 100) / 100);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);
  return <div ref={box} className="motion-fit">{children}</div>;
}

export function MotionCard({ recipeId, marks, specimen }: { recipeId: string; marks: string; specimen: ReactNode }) {
  const recipe = recipes.find((r) => r.id === recipeId);
  const { env } = useSiteEnv();
  const slow = useMemo(() => ({ ...env, motionSpeed: 0.25 }), [env]);
  if (!recipe) return null;
  return (
    <figure className="example motion-example pr-frost" aria-label={`${recipe.label}, played`}>
      <div className="motion-stages">
        <div>
          <div className={`example-ground motion-stage ${env.ground === 'canvas' ? 'on-canvas' : 'pr-plastic'}`}><FitStage>{specimen}</FitStage></div>
          <p className="motion-speed">At your speed ({env.motionSpeed}×)</p>
        </div>
        <div>
          <EnvScope env={slow} className="example-ground motion-stage"><FitStage>{specimen}</FitStage></EnvScope>
          <p className="motion-speed">At a quarter speed</p>
        </div>
      </div>
      <figcaption className="motion-plate pr-haze raised">
        <p><strong>{recipe.label}</strong> <code className="inline">{recipe.id}</code></p>
        <p>{marks}</p>
        <p className="muted">
          {recipe.duration} ms{recipe.spring ? `, damping ratio ${recipe.spring.dampingRatio}` : ''}. With reduced motion: {recipe.reduced.replace(/\.$/, '').toLowerCase()}.
        </p>
      </figcaption>
    </figure>
  );
}
