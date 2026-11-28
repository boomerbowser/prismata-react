'use client';

/* The seventeen environment axes, and the two scopes they apply to.
 *
 * Every range, choice and default is Prismata's own: `prismataRanges` and
 * `prismataChoices` from the library's provider, and `default` from core's flat
 * token export. Nothing here restates a number core owns.
 *
 * The SITE environment is the reader's: it themes the whole site and every
 * demo follows it. A DEMO can be detached and given its own environment in the
 * sidebar, which is how a dark demo sits on a light page.
 *
 * Brand colour, atmosphere style and fidelity are @prismata/core 3.1's: a brand
 * colour generates the whole palette, with every contrast pair checked. */
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { PrismataProvider, prismataRanges, prismataChoices, generatePalette, type GeneratedPalette } from '@prismata/react';
import flat from '@prismata/core/flat';

const core = flat as unknown as {
  default: Record<string, string | number | boolean>;
  palettes: Record<string, { name: string; seed: string; companion: string; glow: string; description: string }>;
};

export const PALETTES = core.palettes;
export const RANGES = prismataRanges as unknown as Record<'atmosphere' | 'translucency' | 'elevation' | 'radius' | 'motionSpeed', [number, number]>;
export const CHOICES = prismataChoices as unknown as { mode: string[]; density: string[]; font: string[] };

export interface Env {
  palette: string; mode: string; atmosphere: number; translucency: number; elevation: number; radius: number;
  density: string; font: string; motionSpeed: number; reduceMotion: boolean;
  effects: 'full' | 'opaque'; reduceTransparency: boolean; direction: 'ltr' | 'rtl'; ground: 'plastic' | 'canvas';
  /* A brand colour ('' for none) that generates the palette, where Plastic's
     light falls, and how much of the GPU the materials may use. */
  brand: string; atmosphereStyle: 'aurora' | 'horizon' | 'spotlight' | 'mesh' | 'still'; fidelity: 'baseline' | 'full' | 'lite' | 'auto';
}

export const DEFAULT_ENV: Env = {
  palette: String(core.default['palette']), mode: String(core.default['mode']),
  atmosphere: Number(core.default['atmosphere']), translucency: Number(core.default['translucency']),
  elevation: Number(core.default['elevation']), radius: Number(core.default['radius']),
  density: String(core.default['density']), font: String(core.default['font']),
  motionSpeed: Number(core.default['motionSpeed']), reduceMotion: Boolean(core.default['reduceMotion']),
  effects: 'full', reduceTransparency: false, direction: 'ltr', ground: 'plastic',
  brand: '', atmosphereStyle: 'aurora', fidelity: 'baseline',
};

export type Axis =
  | { key: keyof Env; label: string; kind: 'palette'; help?: string }
  | { key: keyof Env; label: string; kind: 'brand'; help?: string }
  | { key: keyof Env; label: string; kind: 'choice'; options: string[]; help?: string }
  | { key: keyof Env; label: string; kind: 'range'; min: number; max: number; step: number; unit?: string; help?: string }
  | { key: keyof Env; label: string; kind: 'switch'; help?: string };

/* Grouped so the sidebar reads as four short sections, not seventeen rows. */
export const AXIS_GROUPS: { id: string; label: string; axes: Axis[] }[] = [
  { id: 'theme', label: 'Theme', axes: [
    { key: 'palette', label: 'Product palette', kind: 'palette' },
    { key: 'brand', label: 'Or your brand colour', kind: 'brand', help: 'Generates both modes from one colour, every contrast pair checked.' },
    { key: 'mode', label: 'Appearance', kind: 'choice', options: CHOICES.mode },
  ] },
  { id: 'material', label: 'Material', axes: [
    { key: 'atmosphere', label: 'Colour atmosphere', kind: 'range', min: RANGES.atmosphere[0], max: RANGES.atmosphere[1], step: 1, unit: '%', help: 'How much colour the Plastic ground carries. At the floor, Frost has nothing to diffuse.' },
    { key: 'translucency', label: 'Frost base tint', kind: 'range', min: RANGES.translucency[0], max: RANGES.translucency[1], step: 1, unit: '%' },
    { key: 'elevation', label: 'Elevation', kind: 'range', min: RANGES.elevation[0], max: RANGES.elevation[1], step: 1, unit: '%', help: 'Scales shadows and Resin’s optical rims.' },
    { key: 'radius', label: 'Corner radius', kind: 'range', min: RANGES.radius[0], max: RANGES.radius[1], step: 1, unit: 'px', help: 'Action controls stay pills at every value.' },
    { key: 'effects', label: 'Optical effects (product)', kind: 'choice', options: ['full', 'opaque'] },
    { key: 'reduceTransparency', label: 'Reduce transparency (viewer)', kind: 'switch', help: 'The system preference. It overrides the product’s choice.' },
    { key: 'ground', label: 'Demo ground', kind: 'choice', options: ['plastic', 'canvas'], help: 'Canvas is flat and hides the material hierarchy.' },
    { key: 'atmosphereStyle', label: 'Atmosphere style', kind: 'choice', options: ['aurora', 'horizon', 'spotlight', 'mesh', 'still'], help: 'Where the palette’s light falls on Plastic.' },
    { key: 'fidelity', label: 'Fidelity', kind: 'choice', options: ['baseline', 'full', 'lite', 'auto'], help: 'Full lenses Resin’s rim; lite drops live blur for weak devices.' },
  ] },
  { id: 'layout', label: 'Layout and type', axes: [
    { key: 'density', label: 'Content density', kind: 'choice', options: CHOICES.density, help: 'Never tightens a hit target.' },
    { key: 'font', label: 'Typeface', kind: 'choice', options: CHOICES.font },
    { key: 'direction', label: 'Text direction', kind: 'choice', options: ['ltr', 'rtl'] },
  ] },
  { id: 'motion', label: 'Motion', axes: [
    { key: 'motionSpeed', label: 'Animation speed', kind: 'range', min: RANGES.motionSpeed[0], max: RANGES.motionSpeed[1], step: 0.05, unit: '×', help: 'Divides every duration. Visible once something moves.' },
    { key: 'reduceMotion', label: 'Reduce motion', kind: 'switch', help: 'Removes spatial movement and keeps state feedback.' },
  ] },
];
export const AXIS_COUNT = AXIS_GROUPS.reduce((n, g) => n + g.axes.length, 0);

export const changedAxes = (env: Env) => (Object.keys(DEFAULT_ENV) as (keyof Env)[]).filter((k) => env[k] !== DEFAULT_ENV[k]);

/* The key the environment is saved under. The inline script in app/layout.tsx
   reads the same key before first paint. */
export const STORAGE_KEY = 'prismata-docs-env';

/* ------------------------------------------------------------ site scope */
interface SiteEnvValue { env: Env; set: (patch: Partial<Env>) => void; reset: () => void }
const SiteEnvContext = createContext<SiteEnvValue | null>(null);

/* Layout effects run before paint on the client and not at all on the server. */
const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function SiteEnvProvider({ children }: { children: ReactNode }) {
  /* The server renders Prismata's defaults, so hydration starts from them; the
     saved environment is applied before the first paint. */
  const [env, setEnv] = useState<Env>(DEFAULT_ENV);
  const [loaded, setLoaded] = useState(false);
  useClientLayoutEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<Env>;
      const known = Object.fromEntries(Object.entries(saved).filter(([k]) => k in DEFAULT_ENV));
      setEnv({ ...DEFAULT_ENV, ...known });
    } catch { /* private mode, or nothing saved */ }
    setLoaded(true);
  }, []);
  /* The inline script hid the page while a saved environment was pending, so
     the defaults never flash. Show it once that environment is in place. */
  useEffect(() => {
    if (loaded) document.documentElement.removeAttribute('data-env-pending');
  }, [loaded]);

  const value = useMemo<SiteEnvValue>(() => ({
    env,
    set: (patch) => setEnv((prev) => {
      const next = { ...prev, ...patch };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* private mode */ }
      return next;
    }),
    reset: () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch { /* private mode */ }
      setEnv(DEFAULT_ENV);
    },
  }), [env]);
  return <SiteEnvContext.Provider value={value}>{children}</SiteEnvContext.Provider>;
}

export const useSiteEnv = () => {
  const v = useContext(SiteEnvContext);
  if (!v) throw new Error('useSiteEnv outside SiteEnvProvider');
  return v;
};

/* The palette a brand colour generates, or null when there is none or it
   cannot be made legible. Cached per colour, because every demo frame asks. */
const brandCache = new Map<string, GeneratedPalette | null>();
export function brandPalette(hex: string): GeneratedPalette | null {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return null;
  if (!brandCache.has(hex)) {
    try { brandCache.set(hex, generatePalette({ seed: hex, name: 'Brand' })); } catch { brandCache.set(hex, null); }
  }
  return brandCache.get(hex)!;
}

/* A Prismata scope wearing an environment. Used for the site root and for
   every demo stage, so the two are configured by one code path. */
export function EnvScope({ env, children, className, style, ground = true }: {
  env: Env; children: ReactNode; className?: string; style?: CSSProperties; ground?: boolean;
}) {
  const onPlastic = ground && env.ground !== 'canvas';
  const brand = useMemo(() => brandPalette(env.brand), [env.brand]);
  return (
    <PrismataProvider
      palette={(brand ?? env.palette) as never}
      atmosphereStyle={env.atmosphereStyle}
      fidelity={env.fidelity}
      mode={env.mode as never}
      density={env.density as never}
      direction={env.direction}
      effects={env.reduceTransparency ? 'opaque' : env.effects}
      font={env.font as never}
      reduceMotion={env.reduceMotion}
      atmosphere={env.atmosphere}
      translucency={env.translucency}
      elevation={env.elevation}
      radius={env.radius}
      motionSpeed={env.motionSpeed}
      className={[onPlastic ? 'pr-plastic' : '', className].filter(Boolean).join(' ')}
      style={{ ...(ground && !onPlastic ? { background: 'var(--pr-canvas)' } : {}), ...style }}
    >
      {children}
    </PrismataProvider>
  );
}
