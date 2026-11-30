'use client';

/* Motion guide.
 *
 * Meridian's answer to open question 3: show motion through Prismata's own
 * animations and through WebGL 2. Each of the 60 recipes is played from its
 * own keyframes and duration in @prismata/core, at the reader's speed, on the
 * material it belongs to. The four shaders are played on the surfaces they
 * were written for. Nothing plays until the reader asks, because nothing in
 * Prismata moves at rest. Loops (the three continuous indicators) stop
 * themselves after one period here, since nothing is pending. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, SegmentedControl, Slider, useMotion } from '@prismata/react';
import motionRecipes from '@prismata/core/motion-recipes';
import { useSiteEnv, RANGES } from '../_site/env';
import { play, warm, permitted, contactOf, type ShaderId } from '../_site/shaders';
import { Icon } from '../_site/Icon';

interface MotionRecipe {
  id: string; category: string; label: string; duration: number; engine: string; use: string; reduced: string;
  material?: string; spring?: { dampingRatio: number }; loop?: boolean;
}
const motion = (motionRecipes as unknown as { recipes: MotionRecipe[] }).recipes;

const MATERIAL_CLASS: Record<string, string> = { resin: 'pr-resin', frost: 'pr-frost', haze: 'pr-haze', stone: 'pr-stone', plastic: 'pr-plastic', mirage: 'pr-haze' };

/* Played by the library's own useMotion hook: the recipe's keyframes, easing
   and fitted duration, resolved through the provider's speed and reduced
   motion, exactly as a component plays it. */
function RecipeRow({ r }: { r: MotionRecipe }) {
  const [scope, playRecipe, stop] = useMotion();
  const { env } = useSiteEnv();
  const reduced = () => env.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [note, setNote] = useState('');
  const run = async () => {
    setNote(reduced() ? r.reduced : '');
    await playRecipe(r.id as never);
    /* A continuous indicator repeats while work is pending. Nothing is pending
       here, so it plays one period and stops. */
    if (r.loop) setTimeout(stop, Math.min(5000, r.duration / env.motionSpeed));
  };
  return (
    <li className="recipe-row">
      <span className="recipe-stage pr-plastic">
        <span ref={scope as never} className={`recipe-specimen ${MATERIAL_CLASS[r.material ?? 'resin'] ?? 'pr-resin'}`}>{r.label.split(' ')[0]}</span>
      </span>
      <span className="recipe-text">
        <strong>{r.label}</strong> <code className="inline">{r.id}</code>
        <span className="muted">{r.use}</span>
        {note ? <span className="recipe-note" role="status">Reduced motion: {note}</span> : null}
      </span>
      <span className="recipe-figs">
        <span>{Math.round(Math.min(5000, r.duration / env.motionSpeed))} ms</span>
        <span className="muted">{r.spring ? `ζ ${r.spring.dampingRatio}` : r.engine}{r.loop ? ', while pending' : ''}</span>
      </span>
      <Button variant="quiet" onPress={run} aria-label={`Play ${r.label}`}><Icon name="play-circle" size={16} /> Play</Button>
    </li>
  );
}

const SHADERS: { id: ShaderId; title: string; recipe: string; surface: string; claim: string }[] = [
  { id: 'resin-refraction', title: 'Resin refraction', recipe: 'resin-confluence', surface: 'pr-resin', claim: 'A specular band tracks the direction of travel along the rim; the interior stays clear.' },
  { id: 'resin-caustics', title: 'Resin caustics', recipe: 'resin-confluence', surface: 'pr-resin', claim: 'Light focused by the curved rim falls as sparse bright arcs. Press anywhere on the surface.' },
  { id: 'frost-displacement', title: 'Frost displacement', recipe: 'frost-unfold', surface: 'pr-frost', claim: 'Colour, not shape, refracts through 40px of diffusion: a slow warm-to-cool wander.' },
  { id: 'mirage-flow', title: 'Mirage flow', recipe: 'page-in', surface: 'pr-haze', claim: 'A curved front washes across the scene, advected so its edge is organic.' },
];

function ShaderTile({ s }: { s: (typeof SHADERS)[number] }) {
  const { env } = useSiteEnv();
  const ref = useRef<HTMLDivElement>(null);
  const go = (contact?: [number, number]) => play(ref.current, s.id, {
    recipe: s.recipe, contact, pressure: 1, motionSpeed: env.motionSpeed, reduceMotion: env.reduceMotion,
    intensity: env.effects === 'opaque' || env.reduceTransparency ? 0 : 1,
  });
  return (
    <article className="shader-tile pr-haze">
      <div className="shader-stage pr-plastic">
        <span className="specimen-band" aria-hidden="true" />
        <div ref={ref} className={`shader-surface ${s.surface}`} onPointerDown={(e) => go(contactOf(e.currentTarget, e))}>
          <strong>{s.title}</strong>
        </div>
      </div>
      <div className="shader-text">
        <p>{s.claim}</p>
        <Button variant="quiet" onPress={() => go()}><Icon name="play-circle" size={16} /> Play once</Button>
      </div>
    </article>
  );
}

export function MotionGuide() {
  const { env, set } = useSiteEnv();
  const [cat, setCat] = useState('all');
  const cats = useMemo(() => [...new Set(motion.map((r) => r.category))], []);
  const shown = cat === 'all' ? motion : motion.filter((r) => r.category === cat);
  /* Known only in the browser; the server render says nothing either way. */
  const [canShade, setCanShade] = useState(true);
  useEffect(() => {
    /* Builds the four shaders in idle time, and reports whether they can play. */
    let live = true;
    void warm().then((ok) => {
      if (live) setCanShade(ok && permitted({ reduceMotion: env.reduceMotion, intensity: env.effects === 'opaque' || env.reduceTransparency ? 0 : 1 }));
    });
    return () => { live = false; };
  }, [env.reduceMotion, env.effects, env.reduceTransparency]);

  return (
    <article className="page">
      <h1 className="page-title">Motion</h1>
      <p className="lead">
        {motion.length} recipes, each a fitted spring and a duration, played by the components themselves. Press Play on any of them.
        Nothing moves at rest, and with reduced motion every state change still happens, without the movement.
      </p>
      <div className="motion-controls pr-haze">
        <Slider label="Animation speed" minValue={RANGES.motionSpeed[0]} maxValue={RANGES.motionSpeed[1]} step={0.05}
          value={env.motionSpeed} onChange={(v) => set({ motionSpeed: v })} valueText={(v) => `${v.toFixed(2)}×`} />
        <SegmentedControl label="Reduce motion" value={env.reduceMotion ? 'on' : 'off'} onChange={(v) => set({ reduceMotion: v === 'on' })}
          options={[{ value: 'off', label: 'Off' }, { value: 'on', label: 'On' }]} />
        <p className="env-help">Both are site-wide environment settings, the same ones the sidebar holds.</p>
      </div>

      <h2 id="optical-layer">The optical layer</h2>
      <p className="section-intro">
        Prismata’s four WebGL 2 shaders, from <code className="inline">@prismata/core</code>, driven by the spring of the recipe they accompany.
        A canvas exists only while the motion runs; the surface at rest is exactly what the stylesheet draws.
        {canShade ? '' : ' They are off here: WebGL 2 is unavailable, motion is reduced, or effects are opaque. That is the correct result.'}
      </p>
      <div className="shader-grid">{SHADERS.map((s) => <ShaderTile key={s.id} s={s} />)}</div>

      <h2 id="recipes">Recipes</h2>
      <div className="scroll-x"><SegmentedControl label="Category" labelHidden value={cat} onChange={setCat}
        options={[{ value: 'all', label: 'All' }, ...cats.map((c) => ({ value: c, label: c.replace('Material compositions', 'Materials') }))]} /></div>
      <ul className="recipe-list">{shown.map((r) => <RecipeRow key={r.id} r={r} />)}</ul>
    </article>
  );
}
