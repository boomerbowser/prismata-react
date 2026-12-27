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
import { Button, SegmentedControl, Select, Slider, useMotion } from '@prismata/react';
import motionRecipes from '@prismata/core/motion-recipes';
import { useSiteEnv, RANGES } from '../_site/env';
import { play, warm, permitted, contactOf, type ShaderId } from '../_site/shaders';
import { Icon } from '../_site/Icon';

interface MotionRecipe {
  id: string; category: string; label: string; duration: number; engine: string; use: string; reduced: string;
  material?: string; spring?: { dampingRatio: number }; loop?: boolean;
}
const motion = (motionRecipes as unknown as { recipes: MotionRecipe[] }).recipes;

const MATERIAL_CLASS: Record<string, string> = { resin: 'pr-resin', frost: 'pr-frost', haze: 'pr-haze raised', stone: 'pr-stone raised', plastic: 'pr-plastic' };
/* Haze and Stone never sit straight on Plastic. */
const FRAMED = new Set(['haze', 'stone']);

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
  const material = r.material ?? 'resin';
  const specimen = <span ref={scope as never} className={`recipe-specimen ${MATERIAL_CLASS[material] ?? 'pr-resin'}`}>{r.label.split(' ')[0]}</span>;
  return (
    <li className="recipe-row">
      <span className="recipe-stage pr-plastic" aria-hidden="true">
        {FRAMED.has(material) ? <span className="recipe-frame pr-frost">{specimen}</span> : specimen}
      </span>
      <span className="recipe-text">
        <strong>{r.label}</strong>
        <span className="muted">{r.use}</span>
        <code>{r.id}</code>
        {note ? <span className="recipe-note" role="status">With reduced motion: {note}</span> : null}
      </span>
      <span className="recipe-figs">
        <span>{Math.round(Math.min(5000, r.duration / env.motionSpeed))} ms</span>
        {r.loop ? <span className="muted">while pending</span> : null}
      </span>
      <Button variant="quiet" onPress={run} aria-label={`Play ${r.label}`}><Icon name="play-circle" size={16} /> Play</Button>
    </li>
  );
}

const SHADERS: { id: ShaderId; title: string; recipe: string; surface: string; claim: string }[] = [
  { id: 'resin-refraction', title: 'Resin refraction', recipe: 'resin-confluence', surface: 'pr-resin', claim: 'A band of light runs along the rim the way the part is going. The middle stays clear.' },
  { id: 'resin-caustics', title: 'Resin caustics', recipe: 'resin-confluence', surface: 'pr-resin', claim: 'The curved rim focuses light into a few bright arcs. Press anywhere on it.' },
  { id: 'frost-displacement', title: 'Frost displacement', recipe: 'frost-unfold', surface: 'pr-frost', claim: 'Colour drifts slowly from warm to cool under the blur. Shapes stay where they are.' },
  { id: 'mirage-flow', title: 'Overlay flow', recipe: 'page-in', surface: 'pr-haze raised', claim: 'A curved edge washes across the page, as an overlay arrives.' },
];

function ShaderTile({ s }: { s: (typeof SHADERS)[number] }) {
  const { env } = useSiteEnv();
  const ref = useRef<HTMLDivElement>(null);
  const go = (contact?: [number, number]) => play(ref.current, s.id, {
    recipe: s.recipe, contact, pressure: 1, motionSpeed: env.motionSpeed, reduceMotion: env.reduceMotion,
    intensity: env.effects === 'opaque' || env.reduceTransparency ? 0 : 1,
  });
  const surface = (
    <div ref={ref} className={`shader-surface ${s.surface}`} onPointerDown={(e) => go(contactOf(e.currentTarget, e))}><strong>{s.title}</strong></div>
  );
  return (
    <li className="tile shader-tile pr-frost">
      <div className="tile-ground pr-plastic">
        {s.surface.startsWith('pr-haze') ? <div className="shader-frame pr-frost">{surface}</div> : surface}
      </div>
      <p>{s.claim}</p>
      <Button variant="quiet" onPress={() => go()} aria-label={`Play ${s.title}`}><Icon name="play-circle" size={16} /> Play</Button>
    </li>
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
    <article className="page guide">
      <h1 className="page-title">Motion</h1>
      <p className="lead">
        {motion.length} movements, played by the components themselves. Nothing moves until you do something, and with reduced motion
        every change still happens, without the movement.
      </p>
      <div className="motion-controls pr-frost">
        <Slider label="Animation speed" minValue={RANGES.motionSpeed[0]} maxValue={RANGES.motionSpeed[1]} step={0.05}
          value={env.motionSpeed} onChange={(v) => set({ motionSpeed: v })} valueText={(v) => `${v.toFixed(2)}×`} />
        <SegmentedControl label="Reduce motion" value={env.reduceMotion ? 'on' : 'off'} onChange={(v) => set({ reduceMotion: v === 'on' })}
          options={[{ value: 'off', label: 'Off' }, { value: 'on', label: 'On' }]} />
        <p>These change the whole site. They are in the Theme panel too.</p>
      </div>

      <section className="page-section step" aria-labelledby="optical-layer">
        <h2 id="optical-layer">Light</h2>
        <p>
          Four effects drawn with WebGL 2 as a part moves, and only then.
          {canShade ? '' : ' They are off here, because WebGL 2 is missing, motion is reduced or materials are opaque. The movement plays without them.'}
        </p>
        <ul className="tiles shader-tiles">{SHADERS.map((s) => <ShaderTile key={s.id} s={s} />)}</ul>
      </section>

      <section className="page-section step" aria-labelledby="recipes">
        <h2 id="recipes">Every movement</h2>
        <p>Each has one length and one spring, which every component that plays it shares.</p>
        <div className="recipe-pick">
          <Select label="Show" selectedKey={cat} onSelectionChange={(k) => setCat(String(k))}
            options={[{ value: 'all', label: `All ${motion.length}` }, ...cats.map((c) => ({ value: c, label: c.replace('Material compositions', 'Materials') }))]} />
        </div>
        <div className="table-panel pr-frost">
          <ul className="recipe-list table-plate pr-haze raised">{shown.map((r) => <RecipeRow key={r.id} r={r} />)}</ul>
        </div>
      </section>
    </article>
  );
}
