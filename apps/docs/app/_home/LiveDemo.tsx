'use client';

/* The working screen, and the four choices that theme it alone. The theme panel
 * reaches the rest: the screen is an example like any other on the site. */
import { useEffect, useRef } from 'react';
import { AXIS_GROUPS, EnvScope, type Axis, type Env } from '../_site/env';
import { ThemeControl, useDemoEnv, useEnvPanel } from '../_site/EnvPanel';
import { play, warm } from '../_site/shaders';
import { useMedia } from '../_site/useMedia';
import Launch from '../_demos/home/Launch';

const ID = 'home-launch';
const AXES = ['palette', 'mode', 'overlay', 'atmosphere'].map((key): Axis => {
  const axis = AXIS_GROUPS[0]!.axes.find((a) => a.key === key)!;
  /* The screen is shown light or dark; following the system is the site's choice to make. */
  return axis.kind === 'choice' && key === 'mode' ? { ...axis, options: ['light', 'dark'] } : axis;
});

export function LiveDemo() {
  const { env, detached } = useDemoEnv(ID);
  const { setDemoEnv } = useEnvPanel();
  const systemDark = useMedia('(prefers-color-scheme: dark)');
  const shown: Env = env.mode === 'system' ? { ...env, mode: systemDark ? 'dark' : 'light' } : env;
  const screen = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  /* Built in idle time, so the first change has a program to play. */
  useEffect(() => { void warm(['frost-displacement']); }, []);
  /* A new palette or appearance washes across the screen once, with Frost's own
     shader, for as long as the frost-unfold recipe lasts. */
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!detached) return;
    play(screen.current?.querySelector<HTMLElement>('.pr-frost') ?? null, 'frost-displacement', {
      recipe: 'frost-unfold', motionSpeed: env.motionSpeed, reduceMotion: env.reduceMotion, intensity: env.effects === 'opaque' || env.reduceTransparency ? 0 : 1,
    });
  }, [env.palette, env.mode]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="launch">
      {/* One provider whatever the theme, so a reader who has opened Settings stays
          there when the palette changes. It paints its own ground only once the
          theme is its own. */}
      <EnvScope env={env} ground={detached} className="launch-scope">
        <div ref={screen} className="launch-screen" data-example={ID} data-example-title="Northwind launch"><Launch /></div>
      </EnvScope>
      <div className="launch-theme pr-frost" role="group" aria-label="Theme for this screen">
        {AXES.map((axis) => <ThemeControl key={axis.key} axis={axis} env={shown} onChange={(patch) => setDemoEnv(ID, { ...env, ...patch })} />)}
      </div>
    </div>
  );
}
