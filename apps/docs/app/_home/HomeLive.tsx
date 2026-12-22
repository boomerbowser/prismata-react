'use client';

/* The two live parts of the home page: the material stack in the hero, and the
 * working product screen the reader re-themes. WebGL 2 plays only in answer to
 * the reader (a press, a palette change), with Prismata's own shaders, and the
 * page is identical without it. */
import { useEffect, useRef } from 'react';
import { Button, SegmentedControl, Slider } from '@prismata/react';
import { AXIS_COUNT, EnvScope, PALETTES, RANGES, useSiteEnv, type Env } from '../_site/env';
import { useDemoEnv, useEnvPanel } from '../_site/EnvPanel';
import { Icon } from '../_site/Icon';
import { contactOf, play, warm } from '../_site/shaders';
import { Code } from '../_site/Code';
import { Demo } from '../_docs/live';

const DEMO_ID = 'home-workspace';

export function MaterialStack() {
  const { env } = useSiteEnv();
  /* Built in idle time, so the first press has a program to play. */
  useEffect(() => { void warm(['resin-caustics', 'frost-displacement']); }, []);
  const opts = { recipe: 'resin-confluence', pressure: 1, motionSpeed: env.motionSpeed, reduceMotion: env.reduceMotion, intensity: env.effects === 'opaque' || env.reduceTransparency ? 0 : 1 };
  return (
    <figure className="stack-stage" aria-labelledby="stack-caption">
      <figcaption id="stack-caption" className="visually-hidden">Prismata’s material stack: a Plastic ground, a Frost panel, and a Resin control above it.</figcaption>
      <div className="stack-art" aria-hidden="true">
        <span className="blob one" /><span className="blob two" /><span className="blob three" />
      </div>
      <div className="stack-frost pr-frost">
        <div className="stack-haze pr-haze">
          <strong>Frost</strong>
          <span>diffuses what is behind it</span>
        </div>
        {/* A real button, so the press plays for keyboard users too (from the centre). */}
        <button type="button" className="stack-resin pr-resin"
          onPointerDown={(e) => play(e.currentTarget, 'resin-caustics', { ...opts, contact: contactOf(e.currentTarget, e) })}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') play(e.currentTarget, 'resin-caustics', opts); }}>
          <strong>Resin</strong><span>the control plane, press it</span>
        </button>
      </div>
      <span className="stack-label pr-haze"><strong>Plastic</strong> the coloured ground</span>
    </figure>
  );
}

function QuickEnv({ env, onChange }: { env: Env; onChange: (p: Partial<Env>) => void }) {
  const { openFor } = useEnvPanel();
  return (
    <div className="quick-env" role="group" aria-label="Demo environment">
      <div>
        <span className="env-label">Palette</span>
        <div className="swatches" role="radiogroup" aria-label="Product palette">
          {Object.entries(PALETTES).map(([id, p]) => (
            <button key={id} type="button" role="radio" aria-checked={!env.brand && env.palette === id} aria-label={p.name} title={p.name}
              className="swatch pr-bare" style={{ ['--a' as string]: p.seed, ['--b' as string]: p.companion, ['--c' as string]: p.glow }}
              onClick={() => onChange({ palette: id, brand: '' })} />
          ))}
        </div>
      </div>
      <SegmentedControl label="Appearance" value={env.mode === 'dark' ? 'dark' : 'light'} onChange={(v) => onChange({ mode: v })}
        options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
      <Slider label="Colour atmosphere" minValue={RANGES.atmosphere[0]} maxValue={RANGES.atmosphere[1]} value={env.atmosphere}
        onChange={(v) => onChange({ atmosphere: v })} valueText={(v) => `${v}%`} />
      <Slider label="Corner radius" minValue={RANGES.radius[0]} maxValue={RANGES.radius[1]} value={env.radius}
        onChange={(v) => onChange({ radius: v })} valueText={(v) => `${v}px`} />
      <SegmentedControl label="Direction" value={env.direction} onChange={(v) => onChange({ direction: v as Env['direction'] })}
        options={[{ value: 'ltr', label: 'LTR' }, { value: 'rtl', label: 'RTL' }]} />
      <Button variant="quiet" onPress={() => openFor({ kind: 'demo', id: DEMO_ID, label: 'Home workspace' })}>
        <Icon name="sliders-vertical" size={16} /> All {AXIS_COUNT} controls
      </Button>
    </div>
  );
}

export function LiveDemo({ source }: { source: string }) {
  const { env } = useDemoEnv(DEMO_ID);
  const { setDemoEnv } = useEnvPanel();
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const change = (p: Partial<Env>) => setDemoEnv(DEMO_ID, { ...env, ...p });

  /* A palette or appearance change washes across the demo with Frost's
     shader, once, for the frost-unfold recipe's duration. */
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    play(panel.current, 'frost-displacement', { recipe: 'frost-unfold', motionSpeed: env.motionSpeed, reduceMotion: env.reduceMotion, intensity: env.effects === 'opaque' || env.reduceTransparency ? 0 : 1 });
  }, [env.palette, env.mode]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="home-demo" aria-labelledby="try-it">
      <div className="home-section-head">
        <h2 id="try-it">One provider themes everything inside it</h2>
        <p className="muted">This is a working product screen, not a picture of one. Change its palette, appearance or direction: only this scope changes, the page around it does not.</p>
      </div>
      <div className="home-demo-grid">
        <EnvScope env={env} className="home-demo-stage">
          <div ref={panel} className="home-demo-panel pr-frost">
            <Demo file="home/Workspace.tsx" />
          </div>
        </EnvScope>
        <QuickEnv env={env} onChange={change} />
      </div>
      <details className="home-demo-code">
        <summary className="chip-link">View the code for this screen</summary>
        <Code source={source} filename="Workspace.tsx" collapsedLines={0} />
      </details>
    </section>
  );
}
